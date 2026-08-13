SpendWise
Project overview - https://www.loom.com/share/741e1dbd8aeb48ef80fae416c8822f9d

SpendWise is a simple expense tracker. You add what you spent, and it automatically guesses the category for you (like Food, Transport, Rent) using AI — so you don't have to pick a category every single time.

It's built using the MERN stack: MongoDB, Express, React, and Node.js.

What it does
Add expenses — write what you spent money on, the amount, and the date.
Auto category — as you type, an AI model (or a simple keyword system if no AI key is added) suggests a category automatically.
Reports — see charts of how much you spent, split by category, and how your spending changed over the last 6 months.
Ask SpendWise — a small chat box where you can type questions like "How much did I spend on food this month?" and get an answer based on your real data.
Login/Signup — each user has their own account and their own expenses.
Why I built this

Most expense trackers make you manually pick a category every time you add an expense. Most people stop doing that after a few days. So I made the app do it automatically using AI, while still letting you change it if it gets it wrong.

Tech used
Part	Technology
Frontend	React
Backend	Node.js + Express
Database	MongoDB
Authentication	JWT (JSON Web Token)
AI feature	OpenAI API (with a backup keyword system if no API key is added)
Charts	Recharts
Project folders
spendwise/
  backend/    → the API (handles login, expenses, AI, reports)
  frontend/   → the website you see and use
How to run it on your computer
1. Backend setup
cd backend
npm install
cp .env.example .env

Open the .env file and fill in:

MONGO_URI — your MongoDB connection link (local or free MongoDB Atlas)
JWT_SECRET — any random long text, used to keep logins secure
OPENAI_API_KEY — optional. Leave empty and the app will still work, just without real AI (it uses a simple keyword guesser instead)

Then start the backend:

npm run dev

It will run at http://localhost:5000

2. Frontend setup
cd frontend
npm install
cp .env.example .env
npm start

It will open at http://localhost:3000

How the AI part works (in simple words)
You type something like "Dinner at Dominos".
The app sends that text to an AI model and asks: "Which category does this belong to?"
The AI replies with one category name, like "Food".
If there's no AI key set up, or the AI call fails for any reason, the app doesn't break — it falls back to a simple keyword checker (for example, if the text has the word "swiggy" or "dominos", it picks Food automatically).

This way, the app always works, even without internet access to the AI service.

What I'd add next
Recurring expenses (like rent every month)
Export expenses to a CSV file
Shared budgets for families or roommates
A limit warning when you're close to your monthly budget
Author

Made by [Priyanka Sharma] as a personal project to practice full-stack development (MERN) and to learn how to use AI inside a real application.
