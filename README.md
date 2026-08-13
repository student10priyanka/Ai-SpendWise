# SpendWise

A personal expense tracker that sorts your spending into categories for you,
so you don't have to tag every coffee and cab ride by hand.

Built with MongoDB, Express, React, and Node (MERN) — plus one AI feature that
does real work instead of being bolted on for show.

## What it does

- **Track expenses** — add what you spent, on what, and when.
- **Auto-categorize** — as you type a description, SpendWise suggests a
  category (Food, Transport, Bills, etc.) using an AI model. You can always
  override the suggestion before saving.
- **Ask SpendWise** — a small chat where you can ask things like *"How much
  did I spend on food this month?"* and get an answer grounded in your actual
  expense records (not a generic guess).
- **Reports** — a category breakdown and a 6-month spending trend, built with
  MongoDB's aggregation pipeline.
- **Budgets** — optionally set a monthly budget and see what's left.

## Why it works without an API key too

The AI categorizer isn't a hard dependency. If no `OPENAI_API_KEY` is set,
SpendWise automatically falls back to a keyword-based categorizer (e.g. an
expense containing "swiggy" or "zomato" gets tagged Food). This means the app
still runs and demos cleanly even offline — a deliberate design decision, and
a good thing to mention if asked "what happens if the AI call fails?"

## Project structure

```
spendwise/
  backend/          Express API, MongoDB models, AI categorization logic
  frontend/         React app (create-react-app style)
```

## Getting it running

### 1. Backend

```
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — point this at a local MongoDB instance or a free MongoDB
  Atlas cluster.
- `JWT_SECRET` — any long random string.
- `OPENAI_API_KEY` — optional. Leave blank to use the keyword fallback
  instead of a live AI call.

Then:

```
npm run dev
```

The API runs on `http://localhost:5000` by default.

### 2. Frontend

```
cd frontend
npm install
cp .env.example .env
npm start
```

The app opens on `http://localhost:3000` and talks to the API at the URL set
in `.env`.

## How the pieces fit together (for a quick verbal walkthrough)

1. **Auth** — signup/login with JWT. Passwords are hashed with bcrypt, never
   stored in plain text.
2. **Adding an expense** — the frontend debounces the description field and
   calls `POST /api/expenses/suggest-category` to preview a category as you
   type. On submit, if no category was picked manually, the backend calls
   the same categorization logic again to be safe.
3. **Categorization logic** (`backend/utils/categorizer.js`) — tries the AI
   model with a constrained prompt (fixed list of categories, temperature 0
   for consistency), and falls back to keyword matching if there's no API
   key or the call errors out.
4. **Ask SpendWise** — pulls the user's last 90 days of expenses from MongoDB,
   compresses them into a plain-text table, and passes that as context to the
   model along with the question. This keeps the answer grounded in real data
   instead of the model making things up (a lightweight version of
   retrieval-augmented generation).
5. **Reports** — uses MongoDB's `$group`/`$sum` aggregation to compute
   category totals and a monthly trend directly in the database, rather than
   pulling everything into Node and summing in JavaScript.

## Possible next steps (good to mention if asked "what would you add?")

- Recurring expenses / subscriptions
- Export to CSV
- Shared/household budgets
- Push notifications when nearing a budget limit
