
"use strict";

require("dotenv").config();

const express = require("express");
const multer = require("multer");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const { readPrintedLabel } = require("./services/imageReader");
const { analyzeIngredients } = require("./services/ingredientAnalyzer");
const { generateAIResponse } = require("./services/aiProvider");

const {
    validateAnalysis,
    checkLabelQuality
} = require("./services/safetyEngine");

const app = express();
const PORT = Number(process.env.PORT) || 3002;

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
});

app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
    frameguard: false
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false
}));

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    }
});

app.post(
    "/api/extract-label",
    upload.single("label"),
    async (req, res, next) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: "Please upload a printed ingredient label photo."
                });
            }

            const allowedMimes = ["image/jpeg", "image/png", "image/webp"];
            if (!allowedMimes.includes(req.file.mimetype)) {
                return res.status(400).json({
                    success: false,
                    error: "Sorry for the inconvenience! PDF files are currently not supported. Please convert your PDF pages into JPG images and upload the ingredient label again. https://www.ilovepdf.com/pdf_to_jpg"
                });
            }

            const extracted = await readPrintedLabel(req.file.buffer);
            const quality = checkLabelQuality(extracted);

            return res.json({
                success: true,
                extractedText: extracted.text,
                ocrConfidence: extracted.confidence,
                ocrWarnings: quality.warnings,
                needsReview: extracted.needsReview
            });
        } catch (error) {
            next(error);
        }
    }
);

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        app: "AI Ingredient Scanner Pro",
        status: "running",
        supportedFiles: ["JPG", "PNG", "WEBP"]
    });
});

// Analyze printed ingredient label photo
app.post(
    "/api/analyze-label",
    upload.single("label"),
    async (req, res, next) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: "Please upload a printed ingredient label photo."
                });
            }

            const allowedMimes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedMimes.includes(req.file.mimetype)) {
                return res.status(400).json({
                    success: false,
                    error: "Sorry for the inconvenience! PDF files are currently not supported. Please convert your PDF pages into JPG images and upload the ingredient label again. https://www.ilovepdf.com/pdf_to_jpg"
                });
            }

            const reviewedText = typeof req.body.extractedText === "string"
                ? req.body.extractedText.trim()
                : "";

            // Step 1: Extract printed text using OCR unless the user reviewed it.
            const extracted = reviewedText
                ? {
                    text: reviewedText,
                    confidence: Number(req.body.ocrConfidence) || null,
                    sourceType: "reviewed-label-text",
                    needsReview: false
                }
                : await readPrintedLabel(req.file.buffer);

            // Step 2: Check OCR quality
            const quality = checkLabelQuality(extracted);

            // Step 3: Analyze ingredients using AI
            const analysis = await analyzeIngredients(extracted.text, {
                category: req.body.category || "automatic",
                language: req.body.language || "English"
            });

            // Step 4: Validate AI output
            const safeReport = validateAnalysis(analysis);

            // Step 5: Return report
            return res.json({
                success: true,
                extractedText: extracted.text,
                ocrConfidence: extracted.confidence,
                ocrWarnings: quality.warnings,
                sourceType: extracted.sourceType,
                needsReview: extracted.needsReview,
                report: safeReport
            });

        } catch (error) {
            next(error);
        }
    }
);

app.post("/api/chat", async (req, res, next) => {
    try {
        const question = typeof req.body?.question === "string"
            ? req.body.question.trim()
            : "";
        const report = req.body?.report;
        const language = typeof req.body?.language === "string"
            ? req.body.language
            : "English";

        if (!question) {
            return res.status(400).json({
                success: false,
                error: "Please enter a question."
            });
        }

        if (question.length > 1000) {
            return res.status(400).json({
                success: false,
                error: "Question is too long."
            });
        }

        const answer = await generateAIResponse([
            {
                role: "system",
                content: `You are a detailed, evidence-aware ingredient information assistant. Answer in relation to the supplied product report and ingredient questions. Do not diagnose or prescribe. Give a useful explanation, relevant context, evidence strength, uncertainties, and practical takeaways. For health questions, distinguish established, limited, context-dependent, and unknown evidence. Organize longer answers with short markdown headings and bullets. Avoid unsupported certainty, repetition, and blanket claims. When discussing alternatives, explain suitability and trade-offs. For medicines, supplements, allergies, pregnancy, children, or significant health conditions, advise appropriate professional review when relevant. Write the entire response in ${language}.`
            },
            {
                role: "user",
                content: `Product analysis context:\n${JSON.stringify(report || {})}\n\nQuestion:\n${question}`
            }
        ], {
            temperature: 0.2,
            maxTokens: 1200
        });

        return res.json({
            success: true,
            answer: answer || "I could not generate a response. Please try again."
        });
    } catch (error) {
        next(error);
    }
});

// Central error handler
app.use((err, req, res, next) => {
    console.error("Application error:", err.message);

    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            error: err.code === "LIMIT_FILE_SIZE"
                ? "Image must be smaller than 10 MB."
                : "Image upload failed. Please try again."
        });
    }

    const safeMessage = err.message || "";

    const clientErrors = [
        "No image",
        "Image must",
        "Unsupported file",
        "We could not",
        "Please upload"
    ];

    const isClientError = clientErrors.some(prefix =>
        safeMessage.startsWith(prefix)
    );

    return res.status(isClientError ? 400 : 500).json({
        success: false,
        error: isClientError
            ? safeMessage
            : "The analysis could not be completed. Please try again."
    });
});

// Start server
app.listen(PORT, () => {
    console.log("-------------------------------------");
    console.log(" AI INGREDIENT SCANNER PRO");
    console.log("-------------------------------------");
    console.log(` Server: http://localhost:${PORT}`);
    console.log(` API: http://localhost:${PORT}/api/health`);
    console.log(" Supported uploads: JPG, PNG, WEBP");
    console.log(" PDF uploads: NOT SUPPORTED");
    console.log("-------------------------------------");
});



