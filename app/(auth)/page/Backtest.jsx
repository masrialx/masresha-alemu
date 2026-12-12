/**
 * TradeMind AI's results, in four numbers.
 * - Backtest: backtest_risk50_goat.md of 11 December 2026 in the trading project, checked
 *   against its 2,750 trade rows. Gold inside this backtest is 45%, not 55%.
 * - Live gold: data/ledger.sqlite, closes added up per ticket, 98 wins in 177 trades. Live
 *   results of all markets together are 48.5%, so keep the note under the numbers.
 */
const RESULTS = [
  ["54.6%", "win rate, all markets", "Backtest, 2,750 trades"],
  ["55.4%", "win rate, gold", "Live, 177 trades"],
  ["1.46", "profit factor", "Backtest"],
  ["11 of 12", "months in profit", "Backtest"],
];

export default function Backtest() {
  return (
    <section aria-labelledby="backtest" className="rounded-xl border border-line bg-surface px-5 py-8 max-md:text-center sm:p-10 lg:order-3 lg:col-span-2">
      <h4 id="backtest" className="text-2xl font-semibold tracking-tight">
        Results
      </h4>
      <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
        {RESULTS.map(([value, label, source]) => (
          <div key={label} className="flex flex-col">
            <dt className="order-2 mt-1 font-medium">{label}</dt>
            <dd className="order-1 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">{value}</dd>
            <dd className="order-3 text-[15px] text-soft">{source}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-[15px] leading-relaxed text-soft">
        Backtest: 12 January to 7 December 2026, seven markets. Live results across all markets are lower so far. Past results do not predict future results.
      </p>
    </section>
  );
}
