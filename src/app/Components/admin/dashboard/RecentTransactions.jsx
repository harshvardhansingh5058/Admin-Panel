import { transactions } from "../data/dashboardData";

const statusStyles = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending:   "bg-amber-50 text-amber-700 border-amber-200",
  Cancelled: "bg-red-50 text-red-600 border-red-200",
};

export default function RecentTransactions() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Recent Transactions</h3>
          <p className="text-xs text-gray-400 mt-0.5">Latest 6 orders</p>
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
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">ID</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Customer</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Product</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Amount</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3 pr-4">Status</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {transactions.map((txn) => (
              <tr key={txn.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3 pr-4 text-xs text-gray-400 font-mono">{txn.id}</td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-semibold text-indigo-600 shrink-0">
                      {txn.customer[0]}
                    </div>
                    <span className="text-xs font-medium text-gray-700 whitespace-nowrap">{txn.customer}</span>
                  </div>
                </td>
                <td className="py-3 pr-4 text-xs text-gray-600 whitespace-nowrap">{txn.product}</td>
                <td className="py-3 pr-4 text-xs font-semibold text-gray-800">{txn.amount}</td>
                <td className="py-3 pr-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusStyles[txn.status]}`}>
                    {txn.status}
                  </span>
                </td>
                <td className="py-3 text-xs text-gray-400 whitespace-nowrap">{txn.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
