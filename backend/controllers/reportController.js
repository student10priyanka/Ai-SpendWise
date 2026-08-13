const mongoose = require("mongoose");
const Expense = require("../models/Expense");

// GET /api/reports/by-category?month=2026-08
async function spendByCategory(req, res, next) {
  try {
    const { month } = req.query;
    const match = { user: new mongoose.Types.ObjectId(req.user._id) };

    if (month) {
      const [year, mon] = month.split("-").map(Number);
      match.date = { $gte: new Date(year, mon - 1, 1), $lt: new Date(year, mon, 1) };
    }

    const results = await Expense.aggregate([
      { $match: match },
      { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $project: { _id: 0, category: "$_id", total: 1, count: 1 } },
    ]);

    res.json(results);
  } catch (err) {
    next(err);
  }
}

// GET /api/reports/monthly-trend?months=6
async function monthlyTrend(req, res, next) {
  try {
    const months = parseInt(req.query.months) || 6;
    const start = new Date();
    start.setMonth(start.getMonth() - (months - 1));
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    const results = await Expense.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user._id), date: { $gte: start } } },
      {
        $group: {
          _id: { year: { $year: "$date" }, month: { $month: "$date" } },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      {
        $project: {
          _id: 0,
          month: {
            $concat: [
              { $toString: "$_id.year" },
              "-",
              {
                $cond: [
                  { $lt: ["$_id.month", 10] },
                  { $concat: ["0", { $toString: "$_id.month" }] },
                  { $toString: "$_id.month" },
                ],
              },
            ],
          },
          total: 1,
        },
      },
    ]);

    res.json(results);
  } catch (err) {
    next(err);
  }
}

// GET /api/reports/summary?month=2026-08
async function monthSummary(req, res, next) {
  try {
    const { month } = req.query;
    const now = new Date();
    const [year, mon] = month
      ? month.split("-").map(Number)
      : [now.getFullYear(), now.getMonth() + 1];

    const start = new Date(year, mon - 1, 1);
    const end = new Date(year, mon, 1);

    const [summary] = await Expense.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user._id),
          date: { $gte: start, $lt: end },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          avgExpense: { $avg: "$amount" },
        },
      },
    ]);

    res.json({
      total: summary?.total || 0,
      count: summary?.count || 0,
      avgExpense: summary?.avgExpense || 0,
      budget: req.user.monthlyBudget || 0,
      remaining: (req.user.monthlyBudget || 0) - (summary?.total || 0),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { spendByCategory, monthlyTrend, monthSummary };
