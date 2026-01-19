import { useState, useEffect } from "react";
import AsianPricer from "./components/AsianPricer";
import ConvergenceChart from "./components/ConvergenceChart";
import PayoffDistributionChart from "./components/PayoffDistributionChart";
import { buildHistogram } from "./lib/histogram";
import { computeVaR_CVaR } from "./lib/riskMetrics";
import RiskSurfaceChart from "./components/RiskSurfaceChart";
import Surface3D from "./components/Surface3D";
import StressHeatmap from "./components/StressHeatmap";
import {
  generateSpotSurface,
  generateVolSurface,
  generateTimeSurface,
  generateSpotVolSurface,
  generateStressHeatmap,
  generateCrashPath,
} from "./lib/MonteCarlo";

export default function App() {
  const [result, setResult] = useState(null);

  const [surfaces, setSurfaces] = useState(null);
  const [surface3D, setSurface3D] = useState(null);
  const [stressMap, setStressMap] = useState(null);
  const [crashPath, setCrashPath] = useState(null);

  useEffect(() => {
    if (!result?.params) return;

    setSurfaces(null);
    setSurface3D(null);
    setStressMap(null);
    setCrashPath(null);

    setTimeout(() => {
      setSurfaces({
        spot: generateSpotSurface(result.params),
        vol: generateVolSurface(result.params),
        time: generateTimeSurface(result.params),
      });

      setSurface3D(generateSpotVolSurface(result.params));
      setStressMap(generateStressHeatmap(result.params));
      setCrashPath(generateCrashPath(result.params, "gfc"));
    }, 50);
  }, [result]);

  return (
    <div className="min-h-screen px-10 py-12 bg-black text-white">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-12">
        <h1 className="text-2xl font-semibold tracking-tight">
          Axiom
        </h1>
        <p className="text-sm text-white/50">
          Quantitative Pricing Engine
        </p>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-12 gap-10">

        {/* LEFT PANEL */}
        <section className="col-span-5 space-y-8">
          <GlassPanel>
            <h2 className="text-3xl font-semibold mb-2">
              Asian Option
            </h2>
            <p className="text-white/60 mb-6">
              Monte Carlo pricing model
            </p>

            <AsianPricer onResult={setResult} />

            {/* 2D Risk Curves ONLY */}
            {surfaces && (
              <div className="grid grid-cols-1 gap-5 mt-10">
                <GlassPanel>
                  <RiskSurfaceChart title="Call vs Spot" data={surfaces.spot} />
                </GlassPanel>

                <GlassPanel>
                  <RiskSurfaceChart title="Call vs Volatility" data={surfaces.vol} />
                </GlassPanel>

                <GlassPanel>
                  <RiskSurfaceChart title="Call vs Maturity" data={surfaces.time} />
                </GlassPanel>
              </div>
            )}
          </GlassPanel>
        </section>

        {/* RIGHT PANEL */}
        <section className="col-span-7 space-y-10">

          {/* Prices + Greeks */}
          <div className="grid grid-cols-4 gap-6">
            <PriceCard label="Asian Call" value={result?.call} color="emerald" />
            <PriceCard label="Asian Put" value={result?.put} color="rose" />
            <PriceCard label="Delta" value={result?.delta} color="emerald" />
            <PriceCard label="Vega" value={result?.vega} color="emerald" />
          </div>

          {/* Risk Metrics */}
          {result && (
            <div className="grid grid-cols-2 gap-6">
              {(() => {
                const pnl = result.callPayoffs.map(p => p - result.call);
                const { VaR, CVaR } = computeVaR_CVaR(pnl, 0.95);

                return (
                  <>
                    <PriceCard label="VaR 95% (P&L)" value={VaR} color="rose" />
                    <PriceCard label="CVaR 95% (P&L)" value={CVaR} color="rose" />
                  </>
                );
              })()}
            </div>
          )}

          {/* Core Charts */}
          <GlassPanel>
            <ConvergenceChart data={result?.convergence} />
            <PayoffDistributionChart
              data={result ? buildHistogram(result.callPayoffs, 25) : null}
            />
          </GlassPanel>

          {/* HERO 3D SURFACE */}
          {surface3D && (
            <GlassPanel hero>
              <h3 className="text-lg font-semibold mb-3 text-white/80">
                Call Price Surface (Spot × Volatility)
              </h3>
              <Surface3D
                surface={surface3D}
                crashPath={crashPath}
              />
            </GlassPanel>
          )}

          {/* STRESS HEATMAP (SECONDARY) */}
          {stressMap && (
            <GlassPanel>
              <h3 className="text-sm font-medium mb-3 text-white/70">
                Stress Heatmap (P&L)
              </h3>
              <StressHeatmap
                heatmap={stressMap}
                crashPath={crashPath}
              />
            </GlassPanel>
          )}

        </section>
      </main>
    </div>
  );
}

/* ================= UI COMPONENTS ================= */

function PriceCard({ label, value, color }) {
  const colorMap = {
    emerald: "text-emerald-400",
    rose: "text-rose-400",
  };

  return (
    <GlassPanel>
      <p className="text-sm text-white/50 mb-1">{label}</p>
      <p className={`text-4xl font-semibold tracking-tight ${colorMap[color]}`}>
        {Number.isFinite(value) ? value.toFixed(4) : "—"}
      </p>
    </GlassPanel>
  );
}

function GlassPanel({ children, hero = false }) {
  return (
    <div
      className={`bg-white/5 backdrop-blur-xl rounded-2xl shadow-lg
        ${hero ? "p-6 min-h-[520px]" : "p-4"}`}
    >
      {children}
    </div>
  );
}