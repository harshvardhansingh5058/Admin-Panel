import { kpiCards } from "../data/dashboardData";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDollarSign,
  faBoxOpen,
  faUsers,
  faCube,
  faArrowTrendUp,
  faArrowTrendDown,
} from "@fortawesome/free-solid-svg-icons";

const iconMap = {
  revenue: faDollarSign,
  orders: faBoxOpen,
  customers: faUsers,
  products: faCube,
};

export default function KpiCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {kpiCards.map((card) => (
        <div
          key={card.label}
          className={`bg-white rounded-xl border ${card.border} p-5 flex items-center gap-4 shadow-sm`}
        >
          {/* Icon */}
          <div className={`w-12 h-12 rounded-full ${card.bg} flex items-center justify-center shrink-0`}>
            <FontAwesomeIcon icon={iconMap[card.icon]} className={`${card.color} text-lg`} />
          </div>

          {/* Text */}
          <div className="min-w-0">
            <p className="text-xs text-gray-500 truncate">{card.label}</p>
            <p className="text-xl font-bold text-gray-800 mt-0.5">{card.value}</p>
            <div className={`flex items-center gap-1 mt-0.5 text-xs font-medium ${card.positive ? "text-emerald-600" : "text-red-500"}`}>
              <FontAwesomeIcon icon={card.positive ? faArrowTrendUp : faArrowTrendDown} className="text-[11px]" />
              <span>{card.change} vs last month</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
