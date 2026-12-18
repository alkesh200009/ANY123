
"use strict";

const ALLOWED_CATEGORIES = [
    "food",
    "beverage",
    "cosmetic",
    "medicine",
    "supplement",
    "unknown"
];

const ALLOWED_ASSESSMENTS = [
    "generally_low_concern",
    "context_dependent",
    "potential_concern",
    "insufficient_information"
];

const ALLOWED_EVIDENCE = [
    "established",
    "moderate",
    "limited",
    "unknown"
];

function cleanText(value, maxLength = 1500) {
    if (typeof value !== "string") return "";
    return value.trim().slice(0, maxLength);
}

function cleanList(value, maxItems = 30) {
    if (!Array.isArray(value)) return [];

    return value
        .filter(item => typeof item === "string")
        .map(item => cleanText(item, 300))
        .filter(Boolean)
        .slice(0, maxItems);
}

function validateAnalysis(report) {
    if (!report || typeof report !== "object") {
        throw new Error("Invalid ingredient analysis.");
    }

    if (!report.product || !Array.isArray(report.ingredients)) {
        throw new Error("The AI analysis is missing required information.");
    }

    const category = ALLOWED_CATEGORIES.includes(
        report.product.category
    ) ? report.product.category : "unknown";

    const ingredients = report.ingredients.slice(0, 100).map(item => {
        if (!item || typeof item !== "object") {
            throw new Error("Invalid ingredient entry.");
        }

        return {
            name: cleanText(item.name, 150),
            purpose: cleanText(item.purpose),
            assessment: ALLOWED_ASSESSMENTS.includes(item.assessment)
                ? item.assessment
                : "insufficient_information",
            healthInformation: cleanText(item.healthInformation),
            cautions: cleanList(item.cautions),
            evidenceLevel: ALLOWED_EVIDENCE.includes(item.evidenceLevel)
                ? item.evidenceLevel
                : "unknown"
        };
    }).filter(item => item.name);

    const alternatives = Array.isArray(report.healthierAlternatives)
        ? report.healthierAlternatives.slice(0, 15).map(item => ({
            alternative: cleanText(item.alternative, 200),
            reason: cleanText(item.reason),
            category: cleanText(item.category, 100)
        })).filter(item => item.alternative)
        : [];

    const overall = report.overallAssessment || {};

    return {
        product: {
            name: cleanText(report.product.name, 200) || "Unknown product",
            category,
            purpose: cleanText(report.product.purpose),
            labelLimitations: cleanList(report.product.labelLimitations)
        },

        ingredients,

        allergens: cleanList(report.allergens),
        priorityConcerns: cleanList(report.priorityConcerns),

        healthierAlternatives: alternatives,

        overallAssessment: {
            summary: cleanText(overall.summary),
            positivePoints: cleanList(overall.positivePoints),
            pointsToConsider: cleanList(overall.pointsToConsider),
            confidence: ["low", "medium", "high"].includes(overall.confidence)
                ? overall.confidence
                : "low"
        },

        disclaimer:
            "Educational information only. Ingredient risks depend on the substance, amount, exposure, regulations and individual circumstances. This is not medical advice."
    };
}

function checkLabelQuality(ocrResult) {
    if (!ocrResult || typeof ocrResult.text !== "string") {
        throw new Error("No readable label text was provided.");
    }

    const text = ocrResult.text.trim();

    if (text.length < 5) {
        throw new Error("The printed ingredient label could not be read.");
    }

    const warnings = [];

    if (
        typeof ocrResult.confidence === "number" &&
        ocrResult.confidence < 65
    ) {
        warnings.push(
            "OCR confidence is low. Please verify the extracted ingredient names against the original packaging."
        );
    }

    if (text.length < 30) {
        warnings.push(
            "The extracted text is short. The complete ingredient list may not have been captured."
        );
    }

    return {
        valid: true,
        warnings
    };
}

module.exports = {
    validateAnalysis,
    checkLabelQuality
};
