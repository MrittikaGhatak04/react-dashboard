
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Download,
  CalendarDays,
  CircleDollarSign,
} from "lucide-react";

import SummaryCards from "./components/SummaryCards";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import ExpenseCharts from "./components/ExpenseCharts";

import "./App.css";

const STORAGE_KEY = "expense_tracker_transactions";

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function readTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function downloadCSV(transactions) {
  if (transactions.length === 0) {
    alert("There are no transactions to export.");
    return;
  }

  const headers = ["Title", "Type", "Amount", "Category", "Date"];

  const rows = transactions.map((item) => [
    item.title,
    item.type,
    item.amount,
    item.category,
    item.date,
  ]);

  const escapeCSV = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csvContent = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) => row.map(escapeCSV).join(",")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "expense-tracker-records.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function App() {
  const [transactions, setTransactions] = useState(readTransactions);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  function addTransaction(transaction) {
    setTransactions((previous) => [transaction, ...previous]);
  }

  function deleteTransaction(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (confirmed) {
      setTransactions((previous) =>
        previous.filter((item) => item.id !== id)
      );
    }
  }

  const monthlyTransactions = useMemo(
    () =>
      transactions.filter(
        (item) => item.date?.slice(0, 7) === selectedMonth
      ),
    [transactions, selectedMonth]
  );

  const income = monthlyTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expenses = monthlyTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = income - expenses;

  const filteredTransactions = monthlyTransactions.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const formattedMonth = new Date(
    `${selectedMonth}-01T12:00:00`
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="app-container">
      <header className="main-header">
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={22} />
          </div>
          <div>
            <h1>Moneta<span>.</span></h1>
            <p>PERSONAL FINANCE TRACKER</p>
          </div>
        </div>

        <div className="header-right">
          <div className="header-date">
            <CalendarDays size={15} />
            <span>{formattedMonth}</span>
          </div>

          <button
            className="export-button"
            onClick={() => downloadCSV(monthlyTransactions)}
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      <main className="dashboard">
        <section className="welcome-section">
          <div>
            <span className="eyebrow">YOUR FINANCIAL OVERVIEW</span>
            <h2>Take control of your money.</h2>
            <p>Track your income, understand your spending and plan ahead.</p>
          </div>

          <div className="month-selector">
            <label htmlFor="month-picker">Select month</label>
            <input
              id="month-picker"
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>
        </section>

        <SummaryCards
          income={income}
          expenses={expenses}
          balance={balance}
        />

        <div className="main-grid">
          <TransactionForm onAdd={addTransaction} />

          <section className="balance-panel">
            <div className="balance-top">
              <div>
                <span className="eyebrow">MONTHLY BALANCE</span>
                <h2>
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 2,
                  }).format(balance)}
                </h2>
              </div>
              <div className="balance-icon">
                <CircleDollarSign size={24} />
              </div>
            </div>

            <p>
              {balance >= 0
                ? "You're spending within your monthly income."
                : "Your expenses are higher than your income this month."}
            </p>

            <div className="balance-divider" />

            <div className="balance-breakdown">
              <div>
                <span>Income</span>
                <strong className="positive">
                  + ₹{income.toLocaleString("en-IN")}
                </strong>
              </div>
              <div>
                <span>Expenses</span>
                <strong className="negative">
                  - ₹{expenses.toLocaleString("en-IN")}
                </strong>
              </div>
            </div>
          </section>
        </div>

        <ExpenseCharts
          transactions={transactions}
          selectedMonth={selectedMonth}
        />

        <TransactionList
          transactions={filteredTransactions}
          onDelete={deleteTransaction}
          search={search}
          setSearch={setSearch}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
        />

        <footer className="app-footer">
          <div className="footer-brand">MONETA.</div>
          <p>Made for smarter money management.</p>
          <span>YOUR MONEY. YOUR CONTROL.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
