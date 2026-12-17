
import { Trash2, Search, ArrowDownLeft, ArrowUpRight } from "lucide-react";

function TransactionList({
  transactions,
  onDelete,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
}) {
  const categories = [
    "All",
    "Food",
    "Shopping",
    "Travel",
    "Bills",
    "Education",
    "Health",
    "Entertainment",
    "Salary",
    "Freelance",
    "Business",
    "Investment",
    "Gift",
    "Other",
  ];

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <section className="transaction-list panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR RECORDS</span>
          <h2>Transactions</h2>
        </div>
        <span className="record-count">
          {transactions.length} records
        </span>
      </div>

      <div className="filter-row">
        <div className="search-box">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category === "All" ? "All categories" : category}
            </option>
          ))}
        </select>
      </div>

      {transactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">₹</div>
          <h3>No transactions found</h3>
          <p>Add a transaction or change your search and filters.</p>
        </div>
      ) : (
        <div className="transaction-items">
          {transactions.map((item) => {
            const isIncome = item.type === "income";

            return (
              <div className="transaction-item" key={item.id}>
                <div className={`transaction-icon ${isIncome ? "income-icon" : ""}`}>
                  {isIncome ? (
                    <ArrowDownLeft size={19} />
                  ) : (
                    <ArrowUpRight size={19} />
                  )}
                </div>

                <div className="transaction-info">
                  <strong>{item.title}</strong>
                  <span>
                    {item.category} · {item.date}
                  </span>
                </div>

                <strong className={`transaction-amount ${isIncome ? "positive" : "negative"}`}>
                  {isIncome ? "+" : "-"}{formatMoney(item.amount)}
                </strong>

                <button
                  className="delete-button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Delete ${item.title}`}
                  title="Delete transaction"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default TransactionList;
