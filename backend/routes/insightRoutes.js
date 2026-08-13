const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { askAboutSpending } = require("../controllers/insightController");

router.use(protect);
router.post("/ask", askAboutSpending);

module.exports = router;
