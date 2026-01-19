import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ConvergenceChart({ data }) {
  if (!data) return null;

  return (
    <div className="h-72 mt-6">
      <h4 className="text-sm text-white/60 mb-4">
        Monte Carlo Convergence
      </h4>

      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis
            dataKey="sims"
            stroke="#666"
            tick={{ fill: "#888", fontSize: 12 }}
          />
          <YAxis
            stroke="#666"
            tick={{ fill: "#888", fontSize: 12 }}
          />
          <Tooltip content={<AppleTooltip />} />
          <Line
            type="monotone"
            dataKey="call"
            stroke="#34d399"
            strokeWidth={2.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function AppleTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const price = payload[0].value;

  return (
    <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs text-white/50 mb-1">
        Asian Call
      </p>
      <p className="text-lg font-semibold text-emerald-400">
        {price.toFixed(4)}
      </p>
    </div>
  );
}