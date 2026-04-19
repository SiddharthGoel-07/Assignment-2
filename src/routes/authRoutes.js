const express = require("express");
const { register, login, getProfile } = require("../controllers/authController");
const protect = require("../middleware/protect");
const validate = require("../middleware/validate");
const { registerSchema, loginSchema } = require("../validators/authValidators");

const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/profile", protect, getProfile);

module.exports = router;
