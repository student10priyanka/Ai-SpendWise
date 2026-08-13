import React, { useState, useRef, useEffect } from "react";
import api from "../api/axios";

const STARTER_QUESTIONS = [
  "How much did I spend on food this month?",
  "What's my biggest spending category?",
  "Am I spending more than last month?",
];

export default function Insights() {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Ask me anything about your spending — like \"how much did I spend on transport last month?\"",
    },
  ]);
  const [input, setInput] = useState("");
  const [asking, setAsking] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function ask(question) {
    if (!question.trim() || asking) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setAsking(true);

    try {
      const { data } = await api.post("/insights/ask", { question });
      setMessages((prev) => [...prev, { role: "ai", text: data.answer }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: err.response?.data?.message || "Sorry, I couldn't work that out. Try again?" },
      ]);
    } finally {
      setAsking(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    ask(input);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Ask SpendWise</h1>
          <p>Questions answered using your own expense history — nothing made up.</p>
        </div>
      </div>

      <div className="card">
        <div className="suggested-questions">
          {STARTER_QUESTIONS.map((q) => (
            <button key={q} type="button" onClick={() => ask(q)} disabled={asking}>
              {q}
            </button>
          ))}
        </div>

        <div className="chat-box" ref={scrollRef}>
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg ${m.role}`}>
              {m.text}
            </div>
          ))}
          {asking && <div className="chat-msg ai">Checking your expenses…</div>}
        </div>

        <form className="chat-input-row" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Ask a question about your spending…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn-primary" type="submit" disabled={asking}>
            Ask
          </button>
        </form>
      </div>
    </div>
  );
}
