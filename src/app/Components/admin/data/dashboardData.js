// KPI Summary Cards
export const kpiCards = [
  {
    label: "Total Revenue",
    value: "$45,231",
    change: "+20.1%",
    positive: true,
    icon: "revenue",
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-100",
  },
  {
    label: "Total Orders",
    value: "2,350",
    change: "+15.3%",
    positive: true,
    icon: "orders",
    color: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-100",
  },
  {
    label: "Total Customers",
    value: "8,549",
    change: "+8.5%",
    positive: true,
    icon: "customers",
    color: "text-cyan-600",
    bg: "bg-cyan-50",
    border: "border-cyan-100",
  },
  {
    label: "Total Products",
    value: "1,423",
    change: "-2.4%",
    positive: false,
    icon: "products",
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-100",
  },
];

// Revenue Chart — monthly earning vs expense
export const revenueData = [
  { month: "Jan", earning: 4000, expense: 2400 },
  { month: "Feb", earning: 3000, expense: 1398 },
  { month: "Mar", earning: 6000, expense: 2800 },
  { month: "Apr", earning: 4780, expense: 3908 },
  { month: "May", earning: 5890, expense: 4800 },
  { month: "Jun", earning: 4390, expense: 3800 },
  { month: "Jul", earning: 7490, expense: 4300 },
  { month: "Aug", earning: 6000, expense: 3200 },
  { month: "Sep", earning: 5200, expense: 2900 },
  { month: "Oct", earning: 6800, expense: 3500 },
  { month: "Nov", earning: 7200, expense: 4100 },
  { month: "Dec", earning: 9000, expense: 4800 },
];

// Orders mini bar chart
export const ordersData = [
  { day: "Mon", value: 40 },
  { day: "Tue", value: 55 },
  { day: "Wed", value: 45 },
  { day: "Thu", value: 60 },
  { day: "Fri", value: 50 },
  { day: "Sat", value: 70 },
  { day: "Sun", value: 30 },
];

// Profit mini line chart
export const profitData = [
  { day: "Mon", value: 20 },
  { day: "Tue", value: 35 },
  { day: "Wed", value: 25 },
  { day: "Thu", value: 45 },
  { day: "Fri", value: 60 },
  { day: "Sat", value: 55 },
  { day: "Sun", value: 75 },
];

// Traffic sources donut chart
export const trafficData = [
  { name: "Organic", value: 40, color: "#6366f1" },
  { name: "Social", value: 25, color: "#f97316" },
  { name: "Direct", value: 20, color: "#06b6d4" },
  { name: "Referral", value: 15, color: "#10b981" },
];

// Recent transactions
export const transactions = [
  { id: "#TXN001", customer: "Alice Johnson", product: "MacBook Pro", amount: "$2,499", status: "Completed", date: "Aug 6, 2026" },
  { id: "#TXN002", customer: "Bob Smith", product: "iPhone 15", amount: "$999", status: "Pending", date: "Aug 5, 2026" },
  { id: "#TXN003", customer: "Carol White", product: "AirPods Pro", amount: "$249", status: "Completed", date: "Aug 5, 2026" },
  { id: "#TXN004", customer: "David Lee", product: "iPad Air", amount: "$749", status: "Cancelled", date: "Aug 4, 2026" },
  { id: "#TXN005", customer: "Eva Brown", product: "Apple Watch", amount: "$399", status: "Completed", date: "Aug 4, 2026" },
  { id: "#TXN006", customer: "Frank Miller", product: "Mac Mini", amount: "$599", status: "Pending", date: "Aug 3, 2026" },
];

// Top companies
export const companies = [
  { name: "Dixons", email: "meguc@ruj.io", category: "Technology", views: "23.4k", revenue: "$891.2", sales: 68, trend: "down" },
  { name: "Motels", email: "vecav@hodzi.co.uk", category: "Grocery", views: "78k", revenue: "$668.51", sales: 97, trend: "up" },
  { name: "Zipcar", email: "davcilse@is.gov", category: "Fashion", views: "6.2k", revenue: "$522.29", sales: 62, trend: "up" },
  { name: "Teknix", email: "admin@teknix.com", category: "Electronics", views: "45k", revenue: "$1,204", sales: 84, trend: "up" },
  { name: "Floxo", email: "hello@floxo.io", category: "Lifestyle", views: "12k", revenue: "$340.70", sales: 51, trend: "down" },
];

// Statistics (kept for legacy compatibility)
export const statistics = [
  { label: "Sales", value: "230k", icon: "faArrowTrendUp", color: "text-indigo-500", bg: "bg-indigo-100" },
  { label: "Customers", value: "8.549k", icon: "faUser", color: "text-cyan-500", bg: "bg-cyan-100" },
  { label: "Products", value: "1.423k", icon: "faCube", color: "text-rose-500", bg: "bg-rose-100" },
  { label: "Revenue", value: "$9745", icon: "faDollarSign", color: "text-emerald-500", bg: "bg-emerald-100" },
];
