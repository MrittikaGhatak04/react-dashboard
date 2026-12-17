
import { useState } from "react";
import { Plus } from "lucide-react";

const expenseCategories = [
  "Food",
  "Shopping",
  "Travel",
  "Bills",
  "Education",
  "Health",
  "Entertainment",
  "Other",
];

const incomeCategories = [
  "Salary",
  "Freelance",
  "Business",
  "Investment",
  "Gift",
  "Other",
];

function TransactionForm({ onAdd }) {
  const [type, setType] = useState("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [error, setError] = useState("");

  const categories =
    type === "expense" ? expenseCategories : incomeCategories;

  function handleTypeChange(newType) {
    setType(newType);
    setCategory(newType === "expense" ? "Food" : "Salary");
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) {
      setError("Please enter a transaction title.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError("Please enter an amount greater than zero.");
      return;
    }

    if (!date) {
      setError("Please select a date.");
      return;
    }

    onAdd({
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString(),
      title: title.trim(),
      amount: Number(amount),
      category,
      type,
      date,
    });

    setTitle("");
    setAmount("");
    setError("");
    setDate(new Date().toISOString().slice(0, 10));
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <div className="section-heading">
        <div>
          <span className="eyebrow">NEW RECORD</span>
          <h2>Add Transaction</h2>
        </div>
        <div className="form-icon">
          <Plus size={20} />
        </div>
      </div>

      <div className="type-switch">
        <button
          type="button"
          className={type === "expense" ? "selected" : ""}
          onClick={() => handleTypeChange("expense")}
        >
          Expense
        </button>
        <button
          type="button"
          className={type === "income" ? "selected" : ""}
          onClick={() => handleTypeChange("income")}
        >
          Income
        </button>
      </div>

      <label htmlFor="transaction-title">Title</label>
      <input
        id="transaction-title"
        type="text"
        placeholder="e.g. Monthly groceries"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor="transaction-amount">Amount (₹)</label>
      <input
        id="transaction-amount"
        type="number"
        min="0.01"
        step="0.01"
        placeholder="Enter amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <label htmlFor="transaction-category">Category</label>
      <select
        id="transaction-category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {categories.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <label htmlFor="transaction-date">Date</label>
      <input
        id="transaction-date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      {error && <p className="form-error">{error}</p>}

      <button className="add-button" type="submit">
        <Plus size={17} /> Add {type === "expense" ? "Expense" : "Income"}
      </button>
    </form>
  );
}

export default TransactionForm;
