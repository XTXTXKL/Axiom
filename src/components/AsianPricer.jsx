import { useState } from "react";
import { asianOptionMonteCarloWithGreeks as asianOptionMonteCarlo } from "../lib/MonteCarlo";

export default function AsianPricer({ onResult }) {
  const [params, setParams] = useState({
    S0: 100,
    K: 100,
    r: 0.05,
    sigma: 0.2,
    T: 1,
    steps: 252,
    sims: 5000,
  });

  function runSimulation() {
    const result = asianOptionMonteCarlo({
      ...params,
      simulations: params.sims,
    });
    onResult({ ...result, params });
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        {Object.entries(params).map(([key, val]) => (
          <Field
            key={key}
            label={key}
            value={val}
            onChange={(v) =>
              setParams({ ...params, [key]: v })
            }
          />
        ))}
      </div>

      <button
        onClick={runSimulation}
        className="w-full py-3 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition"
      >
        Run Simulation
      </button>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs text-white/40 mb-1">
        {label}
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full bg-white/5 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
      />
    </div>
  );
}