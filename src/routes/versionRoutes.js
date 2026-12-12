const express = require("express");
const { body } = require("express-validator");
const protectAdmin = require("../middleware/adminAuth");
const { getVersion, updateVersion } = require("../controllers/versionController");

const router = express.Router();

// Public route to get the current version
router.get("/", getVersion);

// Admin route to update the version details
router.patch(
    "/admin",
    protectAdmin,
    [
        body("title").optional().trim().notEmpty().isLength({ max: 200 }),
        body("content").optional().trim(),
        // Stored as a string like "1.0.0" / "1.0.1" — not a number.
        body("versionNumber")
            .optional()
            .customSanitizer((value) => (typeof value === "string" ? value.trim() : value))
            .isString()
            .withMessage("Version number must be a string like 1.0.0")
            .bail()
            .matches(/^\d+\.\d+\.\d+$/)
            .withMessage("Version number must be in the format like 1.0.0, 1.0.1")
            .isLength({ max: 50 }),
        // Nullable: may be omitted (keep current), null / "" (clear it), or a string.
        body("link")
            .optional({ values: "null" })
            .isString()
            .withMessage("Link must be a string")
            .trim()
            .isLength({ max: 2048 })
            .withMessage("Link is too long"),
        body("status").optional().isBoolean().toBoolean(),
    ],
    updateVersion,
);

module.exports = router;
