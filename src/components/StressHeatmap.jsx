import Plot from "react-plotly.js";

export default function StressHeatmap({ heatmap, crashPath }) {
  if (!heatmap) return null;

  const { Svals, Vvals, Z } = heatmap;

  return (
    <div>
      <p className="text-sm text-white/60 mb-3">
        Stress Heatmap (P&L)
      </p>

      <Plot
        data={[
          {
            type: "heatmap",
            x: Svals,
            y: Vvals,
            z: Z,
            colorscale: "RdBu",
            reversescale: true,
          },
          ...(crashPath
            ? [
                {
                  type: "scatter",
                  mode: "lines+markers",
                  x: crashPath.map(p => p.S),
                  y: crashPath.map(p => p.sigma),
                  line: { color: "black", width: 4 },
                  marker: { size: 6, color: "black" },
                  name: "Crash Path",
                },
              ]
            : []),
        ]}
        layout={{
          autosize: true,
          xaxis: { title: "Spot" },
          yaxis: { title: "Volatility" },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",
          font: { color: "white" },
        }}
        style={{ width: "100%", height: "400px" }}
      />
    </div>
  );
}