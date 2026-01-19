import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function PayoffDistributionChart({ data }) {
  if (!data) return null;

  return (
    <div className="h-64 mt-10">
      <h4 className="text-sm text-white/60 mb-4">
        Call Payoff Distribution
      </h4>

      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          {/* Deep sea-green Apple-style gradient */}
          <defs>
            <linearGradient id="deepSea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="x"
            tick={{ fill: "#888", fontSize: 12 }}
          />
          <YAxis
            tick={{ fill: "#888", fontSize: 12 }}
          />

          <Tooltip content={<AppleHistTooltip />} />

          <Bar
            dataKey="count"
            fill="url(#deepSea)"
            isAnimationActive={true}
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function AppleHistTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const { x, count } = payload[0].payload;

  return (
    <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs text-white/50 mb-1">
        Payoff ≈ {x.toFixed(2)}
      </p>
      <p className="text-lg font-semibold text-emerald-400">
        {count} paths
      </p>
    </div>
  );
}