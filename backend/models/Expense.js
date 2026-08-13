const mongoose = require("mongoose");

const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills & Utilities",
  "Entertainment",
  "Health",
  "Education",
  "Rent",
  "Groceries",
  "Travel",
  "Other",
];

const expenseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Please describe what this expense was for"],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Please enter an amount"],
      min: [0.01, "Amount must be greater than 0"],
    },
    category: {
      type: String,
      enum: CATEGORIES,
      default: "Other",
    },
    // Records whether the category was picked by the AI helper,
    // chosen manually by the user, or set by the keyword fallback.
    categorySource: {
      type: String,
      enum: ["ai", "manual", "fallback"],
      default: "manual",
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

expenseSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
