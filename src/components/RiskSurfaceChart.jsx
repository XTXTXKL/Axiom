import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function RiskSurfaceChart({ data, title }) {
  if (!Array.isArray(data) || data.length === 0) return null;

  return (
    <div>
      <p className="text-sm text-white/60 mb-2">{title}</p>

      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis dataKey="x" tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
            <Tooltip
              formatter={(v) =>
                Number.isFinite(v) ? v.toFixed(4) : "—"
              }
              contentStyle={{
                backgroundColor: "rgba(0,0,0,0.85)",
                border: "none",
                borderRadius: 8,
              }}
            />
            <Line
              type="monotone"
              dataKey="y"
              stroke="#34d399"
              strokeWidth={2.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}