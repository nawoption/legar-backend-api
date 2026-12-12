const { validationResult } = require("express-validator");
const Version = require("../models/Version");

// Legacy docs stored versionNumber as a number (1, 1.5). Always return it
// as a string like "1.0.0" / "1.5.0" so clients (and the dashboard toggle,
// which sends the loaded value back) never see the old numeric form.
const normalizeVersionNumber = (value) => {
    if (value == null) return value;
    const str = String(value).trim();
    if (/^\d+\.\d+\.\d+$/.test(str)) return str;
    if (/^\d+$/.test(str)) return `${str}.0.0`;
    if (/^\d+\.\d+$/.test(str)) return `${str}.0`;
    return str;
};

const getVersion = async (req, res, next) => {
    try {
        const version = await Version.findOne({})
            .sort({ updatedAt: -1 })
            .select("-_id -__v -createdAt -updatedAt -singleton");
        if (!version) return res.status(404).json({ message: "Version not found" });
        // Docs created before `link` existed have no value — always return null.
        if (version.link === undefined) version.link = null;
        if (version.versionNumber !== undefined) version.versionNumber = normalizeVersionNumber(version.versionNumber);
        res.json(version);
    } catch (error) {
        next(error);
    }
};

const updateVersion = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        // Load-then-save instead of findOneAndUpdate+runValidators:
        // validating a partial update (e.g. { status } from the dashboard
        // switch) against the upsert failed with "content is required".
        // Merging into the existing document validates the full record.
        const version = (await Version.findOne({})) || new Version({ singleton: true });
        for (const field of ["title", "content", "versionNumber", "status"]) {
            if (req.body[field] !== undefined) version[field] = req.body[field];
        }
        // Nullable link: sanitize ""/whitespace (validator trims) to null so
        // clearing the field in the dashboard actually clears it. Omitted
        // (undefined) leaves the existing link untouched.
        if (req.body.link !== undefined) {
            version.link = req.body.link ? req.body.link : null;
        } else if (version.link === undefined) {
            version.link = null;
        }
        version.singleton = true;
        // Legacy docs load as e.g. "1" (setter doesn't run on init) — normalize
        // before saving so a partial update (e.g. status-only) doesn't fail
        // the model's format validator and gets persisted as "1.0.0".
        version.versionNumber = normalizeVersionNumber(version.versionNumber);
        await version.save();

        res.json(version);
    } catch (error) {
        next(error);
    }
};

module.exports = { getVersion, updateVersion };
