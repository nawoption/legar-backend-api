const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const Admin = require("../models/Admin");

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

const login = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const admin = await Admin.findOne({ email: req.body.email.toLowerCase().trim() }).select("+password");
        if (!admin || !(await admin.comparePassword(req.body.password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.json({ token: signToken(admin._id), admin: { id: admin._id, name: admin.name, email: admin.email } });
    } catch (error) {
        next(error);
    }
};

const listAdmins = async (req, res, next) => {
    try {
        const admins = await Admin.find().sort({ createdAt: -1 }).select("name email createdAt updatedAt");
        res.json(admins);
    } catch (error) {
        next(error);
    }
};

const createAdmin = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const admin = await Admin.create({
            name: req.body.name.trim(),
            email: req.body.email.toLowerCase().trim(),
            password: req.body.password,
        });
        res.status(201).json({ id: admin._id, name: admin.name, email: admin.email, createdAt: admin.createdAt, updatedAt: admin.updatedAt });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: "An admin with this email already exists" });
        next(error);
    }
};

const updateAdmin = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const admin = await Admin.findById(req.params.id).select("+password");
        if (!admin) return res.status(404).json({ message: "Admin not found" });
        if (req.body.name !== undefined) admin.name = req.body.name.trim();
        if (req.body.email !== undefined) admin.email = req.body.email.toLowerCase().trim();
        if (req.body.password) admin.password = req.body.password;
        await admin.save();
        res.json({ id: admin._id, name: admin.name, email: admin.email, createdAt: admin.createdAt, updatedAt: admin.updatedAt });
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: "An admin with this email already exists" });
        next(error);
    }
};

const deleteAdmin = async (req, res, next) => {
    try {
        if (String(req.admin._id) === String(req.params.id)) {
            return res.status(400).json({ message: "You cannot delete the admin account you are using" });
        }
        const admin = await Admin.findByIdAndDelete(req.params.id);
        if (!admin) return res.status(404).json({ message: "Admin not found" });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

module.exports = { login, listAdmins, createAdmin, updateAdmin, deleteAdmin };
