import { companies } from "../data/dashboardData";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowTrendUp, faArrowTrendDown } from "@fortawesome/free-solid-svg-icons";

const categoryColors = {
  Technology:  "bg-emerald-500/10 text-primary",
  Grocery:     "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Fashion:     "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  Electronics: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  Lifestyle:   "bg-orange-500/10 text-orange-700 dark:text-orange-400",
};

export default function TopCompanies() {
  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Top Companies</h3>
          <p className="text-xs text-text-muted mt-0.5">Best performing partners</p>
        </div>
        <button className="text-xs text-primary hover:underline font-medium transition-colors">
          View all
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Company</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Category</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Views</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Revenue</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3">Sales</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {companies.map((company) => (
              <tr key={company.name} className="hover:bg-surface-muted transition-colors">
                {/* Company */}
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-surface-muted border border-border flex items-center justify-center text-xs font-bold text-text-secondary shrink-0">
                      {company.name[0]}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-primary">{company.name}</p>
                      <p className="text-[11px] text-text-muted">{company.email}</p>
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 pr-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${categoryColors[company.category] ?? "bg-surface-muted text-text-secondary"}`}>
                    {company.category}
                  </span>
                </td>

                {/* Views */}
                <td className="py-3 pr-4 text-xs text-text-secondary">{company.views}</td>

                {/* Revenue */}
                <td className="py-3 pr-4 text-xs font-semibold text-text-primary">{company.revenue}</td>

                {/* Sales progress */}
                <td className="py-3 min-w-[100px]">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-surface-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${company.trend === "up" ? "bg-emerald-500" : "bg-red-400"}`}
                        style={{ width: `${company.sales}%` }}
                      />
                    </div>
                    <div className={`flex items-center gap-0.5 text-[11px] font-medium ${company.trend === "up" ? "text-emerald-600 dark:text-emerald-400" : "text-danger"}`}>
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
