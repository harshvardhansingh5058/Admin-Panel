'use client'

import { BarChart, Bar, Tooltip, ResponsiveContainer } from "recharts";
import { ordersData } from "../data/dashboardData";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowTrendUp } from "@fortawesome/free-solid-svg-icons";

export default function Orders() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm h-full">
      <p className="text-xs text-gray-500">Total Orders</p>
      <p className="text-2xl font-bold text-gray-800 mt-1">2,350</p>
      <div className="flex items-center gap-1 mt-1 text-xs font-medium text-emerald-600">
        <FontAwesomeIcon icon={faArrowTrendUp} className="text-[11px]" />
        <span>+15.3% this week</span>
      </div>
      <div className="h-20 mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={ordersData} barGap={3} barCategoryGap="20%">
            <Tooltip
              contentStyle={{
                fontSize: "11px",
                borderRadius: "6px",
                border: "1px solid #e2e8f0",
              }}
              cursor={{ fill: "rgba(249, 115, 22, 0.08)" }}
              formatter={(value) => [value, "Orders"]}
            />
            <Bar dataKey="value" fill="#f97316" radius={[4, 4, 4, 4]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}