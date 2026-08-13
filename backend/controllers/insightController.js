const Expense = require("../models/Expense");
const { CATEGORIES } = require("../models/Expense");

// ===============================
// OpenAI Configuration
// ===============================

let openaiClient = null;

if (process.env.OPENAI_API_KEY) {
  const OpenAI = require("openai");

  openaiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// ===============================
// Constants
// ===============================

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

// Common words users may use instead of
// the actual category name in the database.
const CATEGORY_SYNONYMS = {
  food: "Food",
  foods: "Food",
  groceries: "Food",
  grocery: "Food",
  restaurant: "Food",
  restaurants: "Food",
  eating: "Food",
  meals: "Food",

  transport: "Transport",
  transportation: "Transport",
  travel: "Transport",
  taxi: "Transport",
  cab: "Transport",
  uber: "Transport",

  shopping: "Shopping",
  shop: "Shopping",

  bills: "Bills",
  bill: "Bills",
  utilities: "Bills",
  utility: "Bills",

  entertainment: "Entertainment",
  movies: "Entertainment",
  movie: "Entertainment",

  health: "Health",
  medical: "Health",
  medicine: "Health",

  education: "Education",
  school: "Education",
  college: "Education",
};

// ===============================
// POST /api/insights/ask
// ===============================
//
// Example:
// {
//   "question": "How much did I spend on food in July?"
// }
//
// This function:
// 1. Gets the logged-in user's expenses
// 2. Uses the last 1 year of data
// 3. Sends real expense data to OpenAI if API key exists
// 4. Otherwise uses the local fallback logic
//
// ===============================

async function askAboutSpending(req, res, next) {
  try {
    const { question } = req.body;

    // -------------------------------
    // Validate question
    // -------------------------------

    if (!question || !question.trim()) {
      return res.status(400).json({
        message: "Please ask a question.",
      });
    }

    // -------------------------------
    // Get expenses from last 1 year
    // -------------------------------

    const since = new Date();

    since.setFullYear(since.getFullYear() - 1);

    const expenses = await Expense.find({
      user: req.user._id,
      date: {
        $gte: since,
      },
    })
      .sort({
        date: -1,
      })
      .limit(300)
      .lean();

    // -------------------------------
    // No expense data
    // -------------------------------

    if (expenses.length === 0) {
      return res.json({
        answer:
          "There's no expense data for the last year, so I can't answer that yet. Add a few expenses first!",
        source: "fallback",
      });
    }

    // -------------------------------
    // If OpenAI is not configured
    // -------------------------------

    if (!openaiClient) {
      return res.json({
        answer: quickAnswerWithoutAI(question, expenses),
        source: "fallback",
      });
    }

    // -------------------------------
    // Prepare expense data for AI
    // -------------------------------

    const compactData = expenses
      .map((expense) => {
        const date = new Date(expense.date)
          .toISOString()
          .slice(0, 10);

        const category = expense.category || "Unknown";

        const amount = Number(expense.amount) || 0;

        const description = expense.description || "";

        return `${date} | ${category} | ${amount} | ${description}`;
      })
      .join("\n");

    // -------------------------------
    // Ask OpenAI
    // -------------------------------

    const response =
      await openaiClient.chat.completions.create({
        model: "gpt-4o-mini",

        temperature: 0.2,

        messages: [
          {
            role: "system",

            content:
              "You are a helpful personal finance assistant inside an expense tracker app called SpendWise. " +
              "Answer the user's question using ONLY the expense records provided below. " +
              "Do not invent expenses, amounts, dates, or categories. " +
              "If the available data does not contain enough information, clearly say that. " +
              "Be concise and easy to understand. " +
              "Use actual numbers from the records. " +
              "Answer in 2-4 sentences whenever possible.\n\n" +
              "Expense record format: date | category | amount | description\n\n" +
              `Expense records from the last 1 year:\n${compactData}`,
          },

          {
            role: "user",
            content: question.trim(),
          },
        ],

        max_tokens: 200,
      });

    // -------------------------------
    // Get AI answer
    // -------------------------------

    const answer =
      response.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      return res.json({
        answer: quickAnswerWithoutAI(question, expenses),
        source: "fallback",
      });
    }

    // -------------------------------
    // Send response
    // -------------------------------

    return res.json({
      answer,
      source: "ai",
    });
  } catch (err) {
    console.error(
      "Insight query failed:",
      err.message
    );

    next(err);
  }
}

// ======================================================
// FALLBACK LOGIC
// Used when OPENAI_API_KEY is not configured
// ======================================================

function quickAnswerWithoutAI(question, expenses) {
  const q = question.toLowerCase().trim();

  const mentionedMonth = findMonthMention(q);

  const mentionedCategory =
    findCategoryMention(q);

  // Example:
  // "How much did I spend on food in July?"
  if (mentionedMonth && mentionedCategory) {
    return answerForMonthAndCategory(
      expenses,
      mentionedMonth,
      mentionedCategory
    );
  }

  // Example:
  // "How much did I spend in July?"
  if (mentionedMonth) {
    return answerForMonth(
      expenses,
      mentionedMonth
    );
  }

  // Example:
  // "How much did I spend on food?"
  if (mentionedCategory) {
    return answerForCategory(
      expenses,
      mentionedCategory
    );
  }

  // Example:
  // "What's my biggest spending category?"
  if (
    /biggest|top|most|highest/.test(q)
  ) {
    return answerTopCategory(expenses);
  }

  // Example:
  // "Am I spending more than last month?"
  if (
    /compar|more than|less than|vs\.?|versus/.test(
      q
    )
  ) {
    return answerComparison(expenses);
  }

  // Example:
  // "What's my total spending?"
  if (
    /how much.*(total|overall|altogether)|total spend|total spending/.test(
      q
    )
  ) {
    return answerOverallTotal(expenses);
  }

  // -------------------------------
  // Default fallback message
  // -------------------------------

  const categoryList =
    CATEGORIES && CATEGORIES.length > 0
      ? CATEGORIES.slice(0, 5).join(", ")
      : "food, transport, shopping";

  return (
    "I couldn't understand that question without AI. " +
    "Try something like \"how much did I spend on food in July?\", " +
    "\"what's my biggest spending category?\", or " +
    "\"total spending this year\". " +
    "Add an OPENAI_API_KEY to enable free-form questions."
  );
}

// ======================================================
// FIND MONTH
// ======================================================

function findMonthMention(q) {
  const now = new Date();

  // Check all month names
  for (
    let i = 0;
    i < MONTH_NAMES.length;
    i++
  ) {
    const monthName = MONTH_NAMES[i];

    const shortName =
      monthName.slice(0, 3);

    if (
      q.includes(monthName) ||
      q.includes(shortName)
    ) {
      let year = now.getFullYear();

      // If user asks for a month that hasn't
      // happened yet this year, assume previous year.
      if (i > now.getMonth()) {
        year -= 1;
      }

      return {
        year,
        month: i,
      };
    }
  }

  // "last month"
  if (q.includes("last month")) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    return {
      year: date.getFullYear(),
      month: date.getMonth(),
    };
  }

  // "this month"
  if (q.includes("this month")) {
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
    };
  }

  return null;
}

// ======================================================
// FIND CATEGORY
// ======================================================

function findCategoryMention(q) {
  // First check actual categories from database/model
  if (Array.isArray(CATEGORIES)) {
    for (const category of CATEGORIES) {
      if (
        q.includes(
          category.toLowerCase()
        )
      ) {
        return category;
      }
    }
  }

  // Then check synonyms
  for (const [word, categoryName] of Object.entries(
    CATEGORY_SYNONYMS
  )) {
    if (q.includes(word)) {
      return resolveActualCategory(
        categoryName
      );
    }
  }

  return null;
}

// ======================================================
// RESOLVE CATEGORY
// Makes synonym matching safe even if the database
// uses different capitalization.
// ======================================================

function resolveActualCategory(categoryName) {
  if (!Array.isArray(CATEGORIES)) {
    return categoryName;
  }

  const actualCategory =
    CATEGORIES.find(
      (category) =>
        category.toLowerCase() ===
        categoryName.toLowerCase()
    );

  return actualCategory || categoryName;
}

// ======================================================
// FILTER EXPENSES BY MONTH
// ======================================================

function filterByMonth(
  expenses,
  { year, month }
) {
  return expenses.filter((expense) => {
    const date = new Date(expense.date);

    return (
      date.getFullYear() === year &&
      date.getMonth() === month
    );
  });
}

// ======================================================
// MONTH LABEL
// ======================================================

function monthLabel({
  year,
  month,
}) {
  const name =
    MONTH_NAMES[month];

  if (!name) {
    return `${year}`;
  }

  return (
    name.charAt(0).toUpperCase() +
    name.slice(1) +
    ` ${year}`
  );
}

// ======================================================
// MONTH + CATEGORY
// ======================================================
//
// Example:
// "How much did I spend on food in July?"
//
// ======================================================

function answerForMonthAndCategory(
  expenses,
  monthInfo,
  category
) {
  const matches =
    filterByMonth(
      expenses,
      monthInfo
    ).filter(
      (expense) =>
        expense.category === category
    );

  if (matches.length === 0) {
    return `You have no ${category} expenses recorded for ${monthLabel(
      monthInfo
    )}.`;
  }

  const total =
    matches.reduce(
      (sum, expense) =>
        sum + (Number(expense.amount) || 0),
      0
    );

  return `In ${monthLabel(
    monthInfo
  )}, you spent ${total.toFixed(
    2
  )} on ${category} across ${
    matches.length
  } expense${
    matches.length > 1 ? "s" : ""
  }.`;
}

// ======================================================
// MONTH ONLY
// ======================================================

function answerForMonth(
  expenses,
  monthInfo
) {
  const matches =
    filterByMonth(
      expenses,
      monthInfo
    );

  if (matches.length === 0) {
    return `You have no expenses recorded for ${monthLabel(
      monthInfo
    )}.`;
  }

  const total =
    matches.reduce(
      (sum, expense) =>
        sum + (Number(expense.amount) || 0),
      0
    );

  return `In ${monthLabel(
    monthInfo
  )}, you spent ${total.toFixed(
    2
  )} across ${
    matches.length
  } expense${
    matches.length > 1 ? "s" : ""
  }.`;
}

// ======================================================
// CATEGORY ONLY
// ======================================================

function answerForCategory(
  expenses,
  category
) {
  const matches =
    expenses.filter(
      (expense) =>
        expense.category === category
    );

  if (matches.length === 0) {
    return `You have no ${category} expenses recorded in the last year.`;
  }

  const total =
    matches.reduce(
      (sum, expense) =>
        sum + (Number(expense.amount) || 0),
      0
    );

  return `Over the last year, you spent ${total.toFixed(
    2
  )} on ${category} across ${
    matches.length
  } expense${
    matches.length > 1 ? "s" : ""
  }.`;
}

// ======================================================
// TOP CATEGORY
// ======================================================

function answerTopCategory(
  expenses
) {
  const byCategory =
    groupByCategory(expenses);

  const entries =
    Object.entries(byCategory);

  if (entries.length === 0) {
    return "There is not enough expense data to determine your biggest spending category.";
  }

  const top =
    entries.sort(
      (a, b) => b[1] - a[1]
    )[0];

  return `Your biggest spending category over the last year is ${top[0]}, at ${top[1].toFixed(
    2
  )}.`;
}

// ======================================================
// MONTH COMPARISON
// ======================================================
//
// Example:
// "Am I spending more than last month?"
//
// ======================================================

function answerComparison(
  expenses
) {
  const now = new Date();

  const thisMonth = {
    year: now.getFullYear(),
    month: now.getMonth(),
  };

  const lastMonthDate =
    new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

  const lastMonth = {
    year: lastMonthDate.getFullYear(),
    month: lastMonthDate.getMonth(),
  };

  const thisTotal =
    filterByMonth(
      expenses,
      thisMonth
    ).reduce(
      (sum, expense) =>
        sum +
        (Number(expense.amount) || 0),
      0
    );

  const lastTotal =
    filterByMonth(
      expenses,
      lastMonth
    ).reduce(
      (sum, expense) =>
        sum +
        (Number(expense.amount) || 0),
      0
    );

  if (thisTotal === lastTotal) {
    return `You've spent ${thisTotal.toFixed(
      2
    )} this month, the same as last month (${lastTotal.toFixed(
      2
    )}).`;
  }

  const difference =
    Math.abs(
      thisTotal - lastTotal
    );

  const direction =
    thisTotal > lastTotal
      ? "more"
      : "less";

  return `You've spent ${thisTotal.toFixed(
    2
  )} this month vs ${lastTotal.toFixed(
    2
  )} last month — that's ${difference.toFixed(
    2
  )} ${direction}.`;
}

// ======================================================
// OVERALL TOTAL
// ======================================================

function answerOverallTotal(
  expenses
) {
  const total =
    expenses.reduce(
      (sum, expense) =>
        sum +
        (Number(expense.amount) || 0),
      0
    );

  return `Over the last year, you've spent ${total.toFixed(
    2
  )} across ${
    expenses.length
  } expenses.`;
}

// ======================================================
// GROUP BY CATEGORY
// ======================================================

function groupByCategory(
  expenses
) {
  const byCategory = {};

  expenses.forEach((expense) => {
    const category =
      expense.category ||
      "Unknown";

    const amount =
      Number(expense.amount) || 0;

    byCategory[category] =
      (byCategory[category] || 0) +
      amount;
  });

  return byCategory;
}

// ======================================================
// EXPORT
// ======================================================

module.exports = {
  askAboutSpending,
};