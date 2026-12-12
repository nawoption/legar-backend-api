const mongoose = require("mongoose");

// Versions are stored as strings like "1.0.0" / "1.0.1".
// Legacy docs saved a number (1, 1.5) — normalize those to "1.0.0" /
// "1.5.0" on assignment so re-saving an old record doesn't fail validation.
// Anything else is left untouched so the `match` validator below rejects it.
const normalizeVersionNumber = (value) => {
    if (value == null) return value;
    const str = String(value).trim();
    if (/^\d+\.\d+\.\d+$/.test(str)) return str;
    if (/^\d+$/.test(str)) return `${str}.0.0`;
    if (/^\d+\.\d+$/.test(str)) return `${str}.0`;
    return str;
};

const versionSchema = new mongoose.Schema(
    {
        singleton: {
            type: Boolean,
            default: true,
            enum: [true],
            unique: true,
        },
        title: { type: String, required: true, trim: true, maxlength: 200, default: "Legar" },
        content: { type: String, required: true, trim: true, default: "" },
        versionNumber: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50,
            default: "1.0.0",
            set: normalizeVersionNumber,
            match: [/^\d+\.\d+\.\d+$/, "Version number must be in the format like 1.0.0, 1.0.1"],
        },
        // Nullable: null = no link. Not `required`, so old docs / omitted values are fine.
        link: { type: String, trim: true, maxlength: 2048, default: null },
        status: { type: Boolean, default: true },
    },
    { timestamps: true },
);

module.exports = mongoose.model("Version", versionSchema);
