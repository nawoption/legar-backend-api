const mongoose = require("mongoose");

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
        versionNumber: { type: Number, required: true, min: 0, default: 1 },
        status: { type: Boolean, default: true },
    },
    { timestamps: true },
);

module.exports = mongoose.model("Version", versionSchema);
