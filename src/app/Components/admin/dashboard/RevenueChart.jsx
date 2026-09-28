'use client'

import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { faCalendar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { generateRevenueData } from "../data/generateRevenueData";

const allData = generateRevenueData();

export default function RevenueChart() {
  function formatDate(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  const [range, setRange] = useState({
    from: new Date(2026, 0, 1),
    to: new Date(2026, 0, 31),
  });

  const filteredData = useMemo(() => {
    if (!range?.from || !range?.to) return [];
    return allData.filter((d) => {
      const day = new Date(d.date);
      return day >= range.from && day <= range.to;
    });
  }, [range]);

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Revenue Report</h3>

        <Popover>
          <PopoverTrigger className="inline-flex items-center gap-2 text-sm border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-50 transition">
            <FontAwesomeIcon icon={faCalendar} className="text-xs" />
            {range?.from && range?.to
              ? `${formatDate(range.from)} - ${formatDate(range.to)}`
              : "Select range"}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="range"
              selected={range}
              onSelect={setRange}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={filteredData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => new Date(d).getDate()} />
          <YAxis />
          <Tooltip labelFormatter={(label) => new Date(label).toDateString()} />
          <Legend />
          <Bar dataKey="earning" name="Earning" fill="#6366f1" radius={[4, 4, 0, 0]} />
          <Bar dataKey="expense" name="Expense" fill="#f97316" radius={[0, 0, 4, 4]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}