const express = require("express");
const { body, param } = require("express-validator");
const protectAdmin = require("../middleware/adminAuth");
const { login, listAdmins, createAdmin, updateAdmin, deleteAdmin } = require("../controllers/adminController");

const router = express.Router();

router.post("/login", [body("email").isEmail().normalizeEmail(), body("password").notEmpty()], login);

router.get("/all", protectAdmin, listAdmins);
router.post(
    "/",
    protectAdmin,
    [body("name").trim().notEmpty().isLength({ max: 100 }), body("email").isEmail().normalizeEmail(), body("password").isLength({ min: 8 })],
    createAdmin,
);
router.patch(
    "/:id",
    protectAdmin,
    [param("id").isMongoId(), body("name").optional().trim().notEmpty().isLength({ max: 100 }), body("email").optional().isEmail().normalizeEmail(), body("password").optional().isLength({ min: 8 })],
    updateAdmin,
);
router.delete("/:id", protectAdmin, [param("id").isMongoId()], deleteAdmin);

module.exports = router;
