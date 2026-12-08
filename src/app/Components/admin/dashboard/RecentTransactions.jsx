import { transactions } from "../data/dashboardData";

const statusStyles = {
  Completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25",
  Pending:   "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25",
  Cancelled: "bg-red-500/10 text-danger border-red-500/25",
};

export default function RecentTransactions() {
  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Recent Transactions</h3>
          <p className="text-xs text-text-muted mt-0.5">Latest 6 orders</p>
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
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">ID</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Customer</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Product</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Amount</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3 pr-4">Status</th>
              <th className="text-left text-xs font-medium text-text-muted pb-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {transactions.map((txn) => (
              <tr key={txn.id} className="hover:bg-surface-muted transition-colors">
                <td className="py-3 pr-4 text-xs text-text-muted font-mono">{txn.id}</td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-emerald-500/15 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                      {txn.customer[0]}
                    </div>
                    <span className="text-xs font-medium text-text-primary whitespace-nowrap">{txn.customer}</span>
                  </div>
                </td>
                <td className="py-3 pr-4 text-xs text-text-secondary whitespace-nowrap">{txn.product}</td>
                <td className="py-3 pr-4 text-xs font-semibold text-text-primary">{txn.amount}</td>
                <td className="py-3 pr-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusStyles[txn.status]}`}>
                    {txn.status}
                  </span>
                </td>
                <td className="py-3 text-xs text-text-muted whitespace-nowrap">{txn.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
