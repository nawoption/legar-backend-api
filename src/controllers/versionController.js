const { validationResult } = require("express-validator");
const Version = require("../models/Version");

const getVersion = async (req, res, next) => {
    try {
        const version = await Version.findOne({})
            .sort({ updatedAt: -1 })
            .select("-_id -__v -createdAt -updatedAt -singleton");
        if (!version) return res.status(404).json({ message: "Version not found" });
        res.json(version);
    } catch (error) {
        next(error);
    }
};

const updateVersion = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const updates = { ...req.body, singleton: true };
        const version = await Version.findOneAndUpdate({}, updates, {
            new: true,
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true,
        });

        res.json(version);
    } catch (error) {
        next(error);
    }
};

module.exports = { getVersion, updateVersion };
