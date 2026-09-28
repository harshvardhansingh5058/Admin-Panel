'use client'

import KpiCards from "../../Components/admin/dashboard/KpiCards";
import WelcomeCard from "../../Components/admin/dashboard/WelcomeCard";
import RevenueChart from "../../Components/admin/dashboard/RevenueChart";
import Orders from "../../Components/admin/dashboard/Orders";
import Profit from "../../Components/admin/dashboard/Profit";
import TrafficSources from "../../Components/admin/dashboard/TrafficSources";
import RecentTransactions from "../../Components/admin/dashboard/RecentTransactions";
import TopCompanies from "../../Components/admin/dashboard/TopCompanies";

export default function AdminPage() {
  return (
    <div className="space-y-5">

      {/* Row 1 — KPI Cards */}
      <KpiCards />

      {/* Row 2 — Welcome + Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1">
          <WelcomeCard />
        </div>
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
      </div>

      {/* Row 3 — Orders, Profit, Traffic Sources */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Orders />
        <Profit />
        <TrafficSources />
      </div>

      {/* Row 4 — Recent Transactions */}
      <RecentTransactions />

      {/* Row 5 — Top Companies */}
      <TopCompanies />

    </div>
  );
}