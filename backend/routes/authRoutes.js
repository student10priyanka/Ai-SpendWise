const express = require("express");
const router = express.Router();
const { signup, login, getProfile, updateBudget } = require("../controllers/authController");
const protect = require("../middleware/auth");

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", protect, getProfile);
router.put("/budget", protect, updateBudget);

module.exports = router;
