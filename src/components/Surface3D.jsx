import Plot from "react-plotly.js";

export default function Surface3D({ surface, crashPath }) {
  if (!surface) return null;

  const { Svals, Vvals, Z } = surface;

  return (
    <div>
      <p className="text-sm text-white/60 mb-3">
        Call Price Surface (Spot × Volatility)
      </p>

      <Plot
        data={[
          {
            type: "surface",
            x: Svals,
            y: Vvals,
            z: Z,
            colorscale: "Viridis",
            opacity: 0.9,
          },
          ...(crashPath
            ? [
                {
                  type: "scatter3d",
                  mode: "lines+markers",
                  x: crashPath.map(p => p.S),
                  y: crashPath.map(p => p.sigma),
                  z: crashPath.map(p => p.call),
                  line: { color: "red", width: 6 },
                  marker: { size: 4, color: "red" },
                  name: "Crash Path",
                },
              ]
            : []),
        ]}
        layout={{
          autosize: true,
          scene: {
            xaxis: { title: "Spot" },
            yaxis: { title: "Volatility" },
            zaxis: { title: "Call Price" },
          },
          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",
          font: { color: "white" },
        }}
        style={{ width: "100%", height: "400px" }}
      />
    </div>
  );
}