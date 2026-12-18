
"use strict";

const Tesseract = require("tesseract.js");

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function validateImage(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("No image was received.");
    }

    if (buffer.length > MAX_FILE_SIZE) {
        throw new Error("Image must be smaller than 10 MB.");
    }

    const isJpeg =
        buffer[0] === 0xFF &&
        buffer[1] === 0xD8 &&
        buffer[2] === 0xFF;

    const isPng = buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );

    const isWebp =
        buffer.subarray(0, 4).toString() === "RIFF" &&
        buffer.subarray(8, 12).toString() === "WEBP";

    if (!isJpeg && !isPng && !isWebp) {
        throw new Error(
            "Unsupported file. Please upload a JPG, PNG or WEBP photo."
        );
    }
}

async function readPrintedLabel(buffer) {
    validateImage(buffer);

    const worker = await Tesseract.createWorker("eng");

    try {
        await worker.setParameters({
            preserve_interword_spaces: "1"
        });

        const result = await worker.recognize(buffer);

        const extractedText = result.data.text
            .replace(/\r/g, "\n")
            .replace(/[ \t]+/g, " ")
            .trim();

        if (extractedText.length < 5) {
            throw new Error(
                "We could not read the printed label clearly. Please upload a sharper, closer photo."
            );
        }

        return {
            success: true,
            text: extractedText,
            confidence: Math.round(result.data.confidence),
            sourceType: "printed-label-image",
            needsReview: result.data.confidence < 65
        };

    } finally {
        await worker.terminate();
    }
}

module.exports = {
    readPrintedLabel
};
