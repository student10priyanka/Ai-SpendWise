const Expense = require("../models/Expense");
const { suggestCategory } = require("../utils/categorizer");

// GET /api/expenses?month=2026-08&category=Food
async function getExpenses(req, res, next) {
  try {
    const { month, category } = req.query;
    const filter = { user: req.user._id };

    if (month) {
      const [year, mon] = month.split("-").map(Number);
      const start = new Date(year, mon - 1, 1);
      const end = new Date(year, mon, 1);
      filter.date = { $gte: start, $lt: end };
    }

    if (category) {
      filter.category = category;
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
}

// POST /api/expenses
// If no category is sent, the AI helper suggests one automatically.
async function createExpense(req, res, next) {
  try {
    const { description, amount, category, date } = req.body;

    if (!description || !amount) {
      return res.status(400).json({ message: "Please add a description and an amount." });
    }

    let finalCategory = category;
    let categorySource = "manual";

    if (!category) {
      const suggestion = await suggestCategory(description);
      finalCategory = suggestion.category;
      categorySource = suggestion.source;
    }

    const expense = await Expense.create({
      user: req.user._id,
      description,
      amount,
      category: finalCategory,
      categorySource,
      date: date || Date.now(),
    });

    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
}

// POST /api/expenses/suggest-category
// Lets the frontend preview the AI's suggestion before the user saves the expense.
async function previewCategory(req, res, next) {
  try {
    const { description } = req.body;
    if (!description) {
      return res.status(400).json({ message: "Please provide a description to categorize." });
    }
    const suggestion = await suggestCategory(description);
    res.json(suggestion);
  } catch (err) {
    next(err);
  }
}

async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }

    const { description, amount, category, date } = req.body;
    if (description !== undefined) expense.description = description;
    if (amount !== undefined) expense.amount = amount;
    if (date !== undefined) expense.date = date;
    if (category !== undefined) {
      expense.category = category;
      expense.categorySource = "manual";
    }

    await expense.save();
    res.json(expense);
  } catch (err) {
    next(err);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found." });
    }
    res.json({ message: "Expense deleted." });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getExpenses,
  createExpense,
  previewCategory,
  updateExpense,
  deleteExpense,
};
