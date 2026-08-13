const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { spendByCategory, monthlyTrend, monthSummary } = require("../controllers/reportController");

router.use(protect);

router.get("/by-category", spendByCategory);
router.get("/monthly-trend", monthlyTrend);
router.get("/summary", monthSummary);

module.exports = router;
