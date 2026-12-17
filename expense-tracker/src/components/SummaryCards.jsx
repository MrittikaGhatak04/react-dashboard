
import { Wallet, TrendingUp, TrendingDown } from "lucide-react";

function SummaryCards({ income, expenses, balance }) {
  const cards = [
    {
      title: "Total Income",
      amount: income,
      icon: TrendingUp,
      type: "income",
    },
    {
      title: "Total Expenses",
      amount: expenses,
      icon: TrendingDown,
      type: "expense",
    },
    {
      title: "Available Balance",
      amount: balance,
      icon: Wallet,
      type: "balance",
    },
  ];

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="summary-grid">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div className={`summary-card ${card.type}`} key={card.title}>
            <div className="summary-top">
              <span>{card.title}</span>
              <div className="summary-icon">
                <Icon size={19} />
              </div>
            </div>

            <h2>{formatMoney(card.amount)}</h2>
            <p>Current month overview</p>
          </div>
        );
      })}
    </div>
  );
}

export default SummaryCards;
