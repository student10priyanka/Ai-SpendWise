const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const {
  getExpenses,
  createExpense,
  previewCategory,
  updateExpense,
  deleteExpense,
} = require("../controllers/expenseController");

router.use(protect);

router.route("/").get(getExpenses).post(createExpense);
router.post("/suggest-category", previewCategory);
router.route("/:id").put(updateExpense).delete(deleteExpense);

module.exports = router;
