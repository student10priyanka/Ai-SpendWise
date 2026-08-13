const { CATEGORIES } = require("../models/Expense");

let openaiClient = null;
if (process.env.OPENAI_API_KEY) {
  const OpenAI = require("openai");
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// A small keyword map used when there's no API key configured,
// or when the AI call fails for any reason. This means the app
// always works, even offline or without billing set up.
const KEYWORD_MAP = {
  Food: ["swiggy", "zomato", "restaurant", "cafe", "coffee", "lunch", "dinner", "breakfast", "pizza", "burger", "dominos", "starbucks", "food"],
  Groceries: ["grocery", "groceries", "supermarket", "bigbasket", "blinkit", "zepto", "vegetables", "milk", "kirana"],
  Transport: ["uber", "ola", "cab", "taxi", "fuel", "petrol", "diesel", "metro", "bus fare", "train ticket", "parking"],
  Shopping: ["amazon", "flipkart", "myntra", "shopping", "clothes", "shoes", "mall"],
  "Bills & Utilities": ["electricity", "water bill", "internet", "wifi", "recharge", "mobile bill", "gas bill", "broadband"],
  Entertainment: ["netflix", "spotify", "movie", "cinema", "prime video", "hotstar", "concert", "game"],
  Health: ["pharmacy", "medicine", "doctor", "hospital", "clinic", "gym", "medical"],
  Education: ["course", "udemy", "coursera", "tuition", "books", "college fee", "exam fee"],
  Rent: ["rent", "landlord", "lease"],
  Travel: ["flight", "hotel", "airbnb", "makemytrip", "train", "trip", "vacation"],
};

function keywordCategorize(description) {
  const text = description.toLowerCase();
  for (const [category, keywords] of Object.entries(KEYWORD_MAP)) {
    if (keywords.some((word) => text.includes(word))) {
      return category;
    }
  }
  return "Other";
}

/**
 * Suggests a category for an expense description.
 * Tries the AI model first (if configured); falls back to the
 * keyword matcher if there's no API key or the call fails.
 *
 * Returns { category, source } where source is "ai" or "fallback".
 */
async function suggestCategory(description) {
  if (!openaiClient) {
    return { category: keywordCategorize(description), source: "fallback" };
  }

  try {
    const response = await openaiClient.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            `You classify a single personal expense into exactly one category from this list: ${CATEGORIES.join(
              ", "
            )}. Reply with only the category name, nothing else, no punctuation.`,
        },
        { role: "user", content: description },
      ],
      max_tokens: 10,
    });

    const raw = response.choices[0]?.message?.content?.trim();
    const match = CATEGORIES.find((c) => c.toLowerCase() === raw?.toLowerCase());

    if (match) {
      return { category: match, source: "ai" };
    }
    // Model returned something we don't recognize — fall back safely
    return { category: keywordCategorize(description), source: "fallback" };
  } catch (err) {
    console.error("AI categorization failed, using fallback:", err.message);
    return { category: keywordCategorize(description), source: "fallback" };
  }
}

module.exports = { suggestCategory, keywordCategorize };
