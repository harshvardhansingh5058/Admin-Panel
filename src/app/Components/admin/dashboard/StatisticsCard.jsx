import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowTrendUp, faUser, faCube, faDollarSign } from "@fortawesome/free-solid-svg-icons";
import { statistics } from "../data/dashboardData";

const iconMap = { faArrowTrendUp, faUser, faCube, faDollarSign };

export default function StatisticsCard() {
  return (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-0 mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-800">Statistics</h3>
        <span className="text-xs text-gray-400">Updated 1 month ago</span>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {statistics.map((stat) => (
          <div key={stat.label} className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className={`w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center ${stat.bg}`}>
              <FontAwesomeIcon icon={iconMap[stat.icon]} className={`${stat.color} text-xs sm:text-sm`} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-800 text-sm sm:text-base truncate">{stat.value}</p>
              <p className="text-[11px] sm:text-xs text-gray-500 truncate">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}