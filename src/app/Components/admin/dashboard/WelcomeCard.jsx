export default function WelcomeCard() {
  return (
    <div className="bg-gradient-to-br from-indigo-600 to-indigo-500 rounded-xl p-6 shadow-sm text-white flex flex-col justify-between h-full">
      <div>
        <p className="text-indigo-200 text-xs font-medium uppercase tracking-wider">Welcome back</p>
        <h2 className="text-lg font-bold mt-1">Congratulations, Admin! 🎉</h2>
        <p className="text-indigo-200 text-sm mt-1.5 leading-relaxed">
          You&apos;ve achieved your sales target for this month. Keep up the great work!
        </p>
      </div>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <p className="text-indigo-200 text-xs">Total Earnings</p>
          <p className="text-3xl font-bold mt-0.5">$48,900</p>
        </div>
        <div className="text-5xl select-none">🏅</div>
      </div>

      <button className="mt-5 w-fit bg-white text-indigo-600 text-xs font-semibold px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors">
        View Sales Report
      </button>
    </div>
  );
}