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
        body("versionNumber").optional().isFloat({ min: 0 }).toFloat(),
        body("status").optional().isBoolean().toBoolean(),
    ],
    updateVersion,
);

module.exports = router;
