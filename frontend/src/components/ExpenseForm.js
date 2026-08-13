import React, { useState, useRef } from "react";
import api from "../api/axios";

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

export default function ExpenseForm({ onAdded }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [suggestion, setSuggestion] = useState(null); // { category, source }
  const [manualCategory, setManualCategory] = useState("");
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const debounceRef = useRef(null);

  function handleDescriptionChange(value) {
    setDescription(value);
    setSuggestion(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 3) return;

    debounceRef.current = setTimeout(async () => {
      try {
        setChecking(true);
        const { data } = await api.post("/expenses/suggest-category", { description: value });
        setSuggestion(data);
      } catch {
        // silently ignore — user can still pick a category manually
      } finally {
        setChecking(false);
      }
    }, 600);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!description.trim() || !amount) {
      setError("Please add a description and an amount.");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        description,
        amount: parseFloat(amount),
        date,
      };
      if (manualCategory) payload.category = manualCategory;

      const { data } = await api.post("/expenses", payload);
      onAdded(data);

      setDescription("");
      setAmount("");
      setSuggestion(null);
      setManualCategory("");
      setDate(new Date().toISOString().slice(0, 10));
    } catch (err) {
      setError(err.response?.data?.message || "Could not save that expense. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="form-error">{error}</div>}

      <div className="expense-form-row">
        <div className="field">
          <label>What was it for?</label>
          <input
            type="text"
            placeholder="e.g. Dinner at Barbeque Nation"
            value={description}
            onChange={(e) => handleDescriptionChange(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Amount</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>Category {manualCategory ? "(chosen by you)" : "(let SpendWise suggest one)"}</label>
        <select value={manualCategory} onChange={(e) => setManualCategory(e.target.value)}>
          <option value="">
            {suggestion ? `Use suggestion: ${suggestion.category}` : "Auto-suggest when I save"}
          </option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="category-suggestion">
        {checking && <span>Thinking about a category…</span>}
        {!checking && suggestion && !manualCategory && (
          <>
            <span
              className={`ai-chip ${suggestion.source === "fallback" ? "fallback" : ""}`}
            >
              {suggestion.source === "ai" ? "AI suggests" : "Suggested"}: {suggestion.category}
            </span>
            <span>— you can pick a different one above before saving.</span>
          </>
        )}
      </div>

      <div style={{ marginTop: 16 }}>
        <button className="btn-primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Add expense"}
        </button>
      </div>
    </form>
  );
}
