
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

const CHART_COLORS = [
  "#A77B55",
  "#D0B49A",
  "#806044",
  "#E8DCCF",
  "#B18B69",
  "#65452E",
  "#C6A17F",
  "#8C8178",
];

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function ExpenseCharts({ transactions, selectedMonth }) {
  const monthlyTransactions = transactions.filter(
    (item) => item.date?.slice(0, 7) === selectedMonth
  );

  const expenseTransactions = monthlyTransactions.filter(
    (item) => item.type === "expense"
  );

  const categoryTotals = expenseTransactions.reduce((result, item) => {
    result[item.category] = (result[item.category] || 0) + item.amount;
    return result;
  }, {});

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value,
  }));

  const income = monthlyTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = expenseTransactions.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const barData = [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
  ];

  const dailyTotals = expenseTransactions.reduce((result, item) => {
    result[item.date] = (result[item.date] || 0) + item.amount;
    return result;
  }, {});

  const lineData = Object.entries(dailyTotals)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, amount]) => ({
      date: date.slice(8, 10),
      amount,
    }));

  const tooltipStyle = {
    backgroundColor: "#211a14",
    border: "1px solid #806449",
    borderRadius: "10px",
    color: "#fff",
  };

  return (
    <section className="charts-section">
      <div className="charts-heading">
        <div>
          <span className="eyebrow">FINANCIAL ANALYTICS</span>
          <h2>Spending Insights</h2>
        </div>
        <span className="chart-period">{selectedMonth}</span>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-title">
            <h3>Expenses by Category</h3>
            <span>Distribution</span>
          </div>

          {pieData.length === 0 ? (
            <div className="chart-empty">No expense data for this month.</div>
          ) : (
            <ResponsiveContainer width="100%" height={270}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatMoney(value)}
                  contentStyle={tooltipStyle}
                />
                <Legend
                  verticalAlign="bottom"
                  wrapperStyle={{ fontSize: "11px", color: "#d0b49a" }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <div className="chart-title">
            <h3>Income vs Expenses</h3>
            <span>Monthly comparison</span>
          </div>

          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={barData} margin={{ top: 15, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid stroke="#59483a" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#b7a28e" fontSize={11} />
              <YAxis stroke="#b7a28e" fontSize={10} />
              <Tooltip
                formatter={(value) => formatMoney(value)}
                contentStyle={tooltipStyle}
              />
              <Bar dataKey="amount" radius={[7, 7, 0, 0]}>
                <Cell fill="#D0B49A" />
                <Cell fill="#806044" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card chart-wide">
          <div className="chart-title">
            <h3>Daily Expense Trend</h3>
            <span>Expense amount by day</span>
          </div>

          {lineData.length === 0 ? (
            <div className="chart-empty">No daily expenses to display.</div>
          ) : (
            <ResponsiveContainer width="100%" height={270}>
              <LineChart data={lineData} margin={{ top: 15, right: 15, left: 5, bottom: 5 }}>
                <CartesianGrid stroke="#59483a" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#b7a28e" fontSize={10} />
                <YAxis stroke="#b7a28e" fontSize={10} />
                <Tooltip
                  formatter={(value) => formatMoney(value)}
                  contentStyle={tooltipStyle}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  name="Expenses"
                  stroke="#D0B49A"
                  strokeWidth={3}
                  dot={{ fill: "#D0B49A", r: 4 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
}

export default ExpenseCharts;
