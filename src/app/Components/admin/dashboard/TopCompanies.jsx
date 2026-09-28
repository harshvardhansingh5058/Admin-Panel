import { companies } from "../data/dashboardData";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowTrendUp, faArrowTrendDown } from "@fortawesome/free-solid-svg-icons";

const categoryColors = {
  Technology:  "bg-indigo-50 text-indigo-700",
  Grocery:     "bg-emerald-50 text-emerald-700",
  Fashion:     "bg-pink-50 text-pink-700",
  Electronics: "bg-cyan-50 text-cyan-700",
  Lifestyle:   "bg-orange-50 text-orange-700",
};

export default function TopCompanies() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Top Companies</h3>
          <p className="text-xs text-gray-400 mt-0.5">Best performing partners</p>
        </div>
        <button className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors">
          View all
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Company</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Category</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Views</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Revenue</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3">Sales</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {companies.map((company) => (
              <tr key={company.name} className="hover:bg-gray-50 transition-colors">
                {/* Company */}
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                      {company.name[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-800">{company.name}</p>
                      <p className="text-[11px] text-gray-400">{company.email}</p>
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 pr-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${categoryColors[company.category] ?? "bg-gray-100 text-gray-600"}`}>
                    {company.category}
                  </span>
                </td>

                {/* Views */}
                <td className="py-3 pr-4 text-xs text-gray-600">{company.views}</td>

                {/* Revenue */}
                <td className="py-3 pr-4 text-xs font-semibold text-gray-800">{company.revenue}</td>

                {/* Sales progress */}
                <td className="py-3 min-w-[100px]">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${company.trend === "up" ? "bg-emerald-500" : "bg-red-400"}`}
                        style={{ width: `${company.sales}%` }}
                      />
                    </div>
                    <div className={`flex items-center gap-0.5 text-[11px] font-medium ${company.trend === "up" ? "text-emerald-600" : "text-red-500"}`}>
                      <FontAwesomeIcon icon={company.trend === "up" ? faArrowTrendUp : faArrowTrendDown} className="text-[10px]" />
                      <span>{company.sales}%</span>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
