import { useMemo, useState } from "react";
import {
  ThemeProvider,
  createTheme,
} from "@mui/material/styles";
import {
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  ShoppingCart,
  AttachMoney,
  People,
  Inventory2,
  TrendingUp,
  NotificationsNone,
  Search,
  CalendarMonth,
  MoreHoriz,
  Download,
  ArrowUpward,
  ArrowDownward,
  Dashboard,
  ReceiptLong,
  BarChart,
  Settings,
  Menu as MenuIcon,
} from "@mui/icons-material";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import "./App.css";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#c49a72" },
    background: {
      default: "#100e0c",
      paper: "#1b1815",
    },
  },
  typography: {
    fontFamily: "'DM Sans', sans-serif",
  },
});

const statusColors = {
  Completed: "#70b98a",
  Processing: "#d2a35e",
  Pending: "#8d9fbd",
  Cancelled: "#d47777",
};

const categories = [
  "Electronics",
  "Fashion",
  "Home & Living",
  "Beauty",
  "Sports",
];

const customers = [
  "Aarav Sharma",
  "Priya Verma",
  "Rahul Gupta",
  "Ananya Singh",
  "Arjun Patel",
  "Isha Mehta",
  "Rohan Das",
  "Sneha Roy",
  "Aditya Kumar",
  "Kavya Nair",
  "Vikram Joshi",
  "Neha Kapoor",
  "Siddharth Rao",
  "Pooja Mishra",
  "Karan Malhotra",
];

const products = [
  "Wireless Headphones",
  "Classic T-Shirt",
  "Smart Watch",
  "Home Decor Set",
  "Running Shoes",
  "Skincare Bundle",
  "Bluetooth Speaker",
  "Leather Backpack",
  "Desk Lamp",
  "Fitness Tracker",
];

const orderStatuses = [
  "Completed",
  "Processing",
  "Pending",
  "Cancelled",
];

const today = new Date();

function dateOffset(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

const initialOrders = Array.from({ length: 30 }, (_, index) => {
  const dayOffset = (index * 3) % 30;
  const amount = 450 + ((index * 379) % 8500);

  return {
    id: `ORD-${String(1001 + index)}`,
    customer: customers[index % customers.length],
    product: products[index % products.length],
    category: categories[index % categories.length],
    date: dateOffset(dayOffset),
    amount,
    status: orderStatuses[index % orderStatuses.length],
  };
});

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function StatusChip({ status }) {
  return (
    <Chip
      label={status}
      size="small"
      className={`status-chip status-${status.toLowerCase()}`}
      icon={
        <span
          className="status-dot"
          style={{ backgroundColor: statusColors[status] }}
        />
      }
    />
  );
}

function StatCard({ title, value, change, icon, positive, subtitle }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{title}</span>
        <div className="stat-icon">{icon}</div>
      </div>

      <h2>{value}</h2>

      <div className="stat-bottom">
        <span className={`stat-change ${positive ? "positive" : "negative"}`}>
          {positive ? <ArrowUpward /> : <ArrowDownward />}
          {change}
        </span>
        <span className="stat-subtitle">{subtitle}</span>
      </div>
    </div>
  );
}

function App() {
  const [orders] = useState(initialOrders);
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [startDate, setStartDate] = useState(dateOffset(30));
  const [endDate, setEndDate] = useState(dateOffset(0));
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesCategory =
        category === "All" || order.category === category;

      const matchesStatus =
        status === "All" || order.status === status;

      const matchesDate =
        order.date >= startDate && order.date <= endDate;

      const matchesSearch =
        `${order.id} ${order.customer} ${order.product}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return (
        matchesCategory &&
        matchesStatus &&
        matchesDate &&
        matchesSearch
      );
    });
  }, [orders, category, status, startDate, endDate, search]);

  const stats = useMemo(() => {
    const completedOrders = filteredOrders.filter(
      (order) => order.status === "Completed"
    );

    const revenue = completedOrders.reduce(
      (sum, order) => sum + order.amount,
      0
    );

    const sales = filteredOrders.reduce(
      (sum, order) => sum + order.amount,
      0
    );

    const uniqueCustomers = new Set(
      filteredOrders.map((order) => order.customer)
    ).size;

    return {
      revenue,
      sales,
      orders: filteredOrders.length,
      customers: uniqueCustomers,
    };
  }, [filteredOrders]);

  const trendData = useMemo(() => {
    const grouped = {};

    filteredOrders.forEach((order) => {
      const label = new Date(`${order.date}T00:00:00`).toLocaleDateString(
        "en-IN",
        { day: "2-digit", month: "short" }
      );

      if (!grouped[label]) {
        grouped[label] = { date: label, revenue: 0, sales: 0 };
      }

      grouped[label].sales += order.amount;

      if (order.status === "Completed") {
        grouped[label].revenue += order.amount;
      }
    });

    return Object.values(grouped).sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
  }, [filteredOrders]);

  const statusData = useMemo(() => {
    return orderStatuses.map((item) => ({
      name: item,
      value: filteredOrders.filter((order) => order.status === item).length,
    }));
  }, [filteredOrders]);

  const resetFilters = () => {
    setCategory("All");
    setStatus("All");
    setStartDate(dateOffset(30));
    setEndDate(dateOffset(0));
    setSearch("");
  };

  const exportCSV = () => {
    const headings = [
      "Order ID",
      "Customer",
      "Product",
      "Category",
      "Date",
      "Amount",
      "Status",
    ];

    const rows = filteredOrders.map((order) => [
      order.id,
      order.customer,
      order.product,
      order.category,
      order.date,
      order.amount,
      order.status,
    ]);

    const csv = [headings, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "order-dashboard-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <ThemeProvider theme={theme}>
      <div className="dashboard-layout">
        <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
          <div className="brand">
            <div className="brand-mark">P</div>
            <span>PRATIM<span className="brand-light">.</span></span>
          </div>

          <div className="workspace-label">WORKSPACE</div>

          <nav className="sidebar-nav">
            <a href="#overview" className="nav-link active">
              <Dashboard /> Overview
            </a>
            <a href="#orders" className="nav-link">
              <ReceiptLong /> Orders
            </a>
            <a href="#analytics" className="nav-link">
              <BarChart /> Analytics
            </a>
          </nav>

          <div className="sidebar-bottom">
            <a href="#settings" className="nav-link">
              <Settings /> Settings
            </a>

            <div className="profile-card">
              <Avatar className="profile-avatar">PD</Avatar>
              <div>
                <strong>Pratim Das</strong>
                <span>Administrator</span>
              </div>
              <MoreHoriz className="profile-more" />
            </div>
          </div>
        </aside>

        <main className="main-content" id="overview">
          <header className="topbar">
            <div className="topbar-left">
              <IconButton
                className="mobile-menu"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <MenuIcon />
              </IconButton>
              <div>
                <p className="breadcrumb">Workspace / Overview</p>
                <h1>Dashboard</h1>
              </div>
            </div>

            <div className="topbar-actions">
              <div className="date-display">
                <CalendarMonth />
                {today.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </div>
              <Tooltip title="Notifications">
                <IconButton className="notification-button">
                  <NotificationsNone />
                  <span className="notification-dot" />
                </IconButton>
              </Tooltip>
              <Avatar className="top-avatar">PD</Avatar>
            </div>
          </header>

          <section className="welcome-section">
            <div>
              <p className="eyebrow">BUSINESS OVERVIEW</p>
              <h2>Good day, Alex <span>✦</span></h2>
              <p>Here's what's happening with your store today.</p>
            </div>

            <Button
              className="export-button"
              startIcon={<Download />}
              onClick={exportCSV}
            >
              Export Report
            </Button>
          </section>

          <section className="filter-panel">
            <div className="filter-title">
              <span>Filters</span>
              <button onClick={resetFilters}>Reset all</button>
            </div>

            <div className="filters">
              <div className="date-filter">
                <label>From date</label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="date-filter">
                <label>To date</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <FormControl size="small" className="filter-select">
                <InputLabel>Category</InputLabel>
                <Select
                  value={category}
                  label="Category"
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <MenuItem value="All">All Categories</MenuItem>
                  {categories.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" className="filter-select">
                <InputLabel>Status</InputLabel>
                <Select
                  value={status}
                  label="Status"
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <MenuItem value="All">All Statuses</MenuItem>
                  {orderStatuses.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          </section>

          <section className="stats-grid">
            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats.revenue)}
              change="+12.8%"
              positive={true}
              subtitle="vs. previous period"
              icon={<AttachMoney />}
            />
            <StatCard
              title="Total Sales"
              value={formatCurrency(stats.sales)}
              change="+8.2%"
              positive={true}
              subtitle="vs. previous period"
              icon={<TrendingUp />}
            />
            <StatCard
              title="Total Orders"
              value={stats.orders.toLocaleString("en-IN")}
              change="+5.4%"
              positive={true}
              subtitle="vs. previous period"
              icon={<ShoppingCart />}
            />
            <StatCard
              title="Customers"
              value={stats.customers.toLocaleString("en-IN")}
              change="-2.1%"
              positive={false}
              subtitle="vs. previous period"
              icon={<People />}
            />
          </section>

          <section className="charts-grid" id="analytics">
            <div className="panel trend-panel">
              <div className="panel-heading">
                <div>
                  <h3>Revenue & Sales Trend</h3>
                  <p>Performance over the selected date range</p>
                </div>
                <span className="panel-menu"><MoreHoriz /></span>
              </div>

              <div className="chart-legend">
                <span><i className="legend-dot revenue-dot" /> Revenue</span>
                <span><i className="legend-dot sales-dot" /> Sales</span>
              </div>

              <div className="line-chart">
                {trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#332d27"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="date"
                        stroke="#8e8378"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        stroke="#8e8378"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11 }}
                        tickFormatter={(value) =>
                          value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
                        }
                      />
                      <ChartTooltip
                        contentStyle={{
                          background: "#211c17",
                          border: "1px solid #493a2d",
                          borderRadius: 9,
                          color: "#fff",
                        }}
                        formatter={(value) => formatCurrency(value)}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue"
                        stroke="#c49a72"
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="sales"
                        name="Sales"
                        stroke="#8c9eae"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="chart-empty">No data for selected filters</div>
                )}
              </div>
            </div>

            <div className="panel status-panel">
              <div className="panel-heading">
                <div>
                  <h3>Order Status</h3>
                  <p>Order distribution by status</p>
                </div>
                <span className="panel-menu"><MoreHoriz /></span>
              </div>

              <div className="pie-chart">
                {filteredOrders.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius={62}
                        outerRadius={94}
                        paddingAngle={4}
                        stroke="none"
                      >
                        {statusData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={statusColors[entry.name]}
                          />
                        ))}
                      </Pie>
                      <ChartTooltip
                        contentStyle={{
                          background: "#211c17",
                          border: "1px solid #493a2d",
                          borderRadius: 9,
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        formatter={(value) => (
                          <span style={{ color: "#b9afa4", fontSize: 11 }}>
                            {value}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="chart-empty">No data for selected filters</div>
                )}
              </div>
            </div>
          </section>

          <section className="panel orders-panel" id="orders">
            <div className="panel-heading orders-heading">
              <div>
                <h3>Recent Orders</h3>
                <p>Manage and track your latest orders</p>
              </div>

              <div className="orders-actions">
                <div className="table-search">
                  <Search />
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Button
                  className="view-all-button"
                  onClick={resetFilters}
                >
                  Clear filters
                </Button>
              </div>
            </div>

            <TableContainer component={Box} className="table-container">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>ORDER ID</TableCell>
                    <TableCell>CUSTOMER</TableCell>
                    <TableCell>PRODUCT</TableCell>
                    <TableCell>CATEGORY</TableCell>
                    <TableCell>DATE</TableCell>
                    <TableCell>AMOUNT</TableCell>
                    <TableCell>STATUS</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredOrders.length > 0 ? (
                    filteredOrders.slice(0, 10).map((order, index) => (
                      <TableRow key={order.id} hover>
                        <TableCell>
                          <span className="order-id">{order.id}</span>
                        </TableCell>
                        <TableCell>
                          <div className="customer-cell">
                            <Avatar className={`customer-avatar avatar-${index % 5}`}>
                              {order.customer
                                .split(" ")
                                .map((part) => part[0])
                                .join("")}
                            </Avatar>
                            <span>{order.customer}</span>
                          </div>
                        </TableCell>
                        <TableCell>{order.product}</TableCell>
                        <TableCell>
                          <span className="category-label">{order.category}</span>
                        </TableCell>
                        <TableCell>{formatDate(order.date)}</TableCell>
                        <TableCell>
                          <strong className="amount-cell">
                            {formatCurrency(order.amount)}
                          </strong>
                        </TableCell>
                        <TableCell>
                          <StatusChip status={order.status} />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <div className="table-empty">
                          No orders match your filters.
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <div className="table-footer">
              <span>
                Showing <strong>{Math.min(filteredOrders.length, 10)}</strong>{" "}
                of <strong>{filteredOrders.length}</strong> orders
              </span>
              <span className="footer-note">Updated just now</span>
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>© 2026 PRATIM Analytics. All rights reserved.</span>
            <span>Designed for better decisions.</span>
          </footer>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;