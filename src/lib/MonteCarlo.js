function boxMuller() {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ================= CORE MONTE CARLO ================= */

export function asianOptionMonteCarlo({
  S0,
  K,
  r,
  sigma,
  T,
  steps,
  simulations,
}) {
  const dt = T / steps;
  const discount = Math.exp(-r * T);

  let callPayoffSum = 0;
  let putPayoffSum = 0;

  const convergence = [];
  const callPayoffs = [];

  for (let i = 1; i <= simulations; i++) {
    let S = S0;
    let sum = 0;

    for (let j = 0; j < steps; j++) {
      const Z = boxMuller();
      S *= Math.exp(
        (r - 0.5 * sigma * sigma) * dt +
          sigma * Math.sqrt(dt) * Z
      );
      sum += S;
    }

    const avg = sum / steps;

    const callPayoff = Math.max(avg - K, 0);
    const putPayoff = Math.max(K - avg, 0);

    const discountedCall = discount * callPayoff;
    const discountedPut = discount * putPayoff;

    callPayoffSum += discountedCall;
    putPayoffSum += discountedPut;

    callPayoffs.push(discountedCall);

    if (i % 100 === 0) {
      convergence.push({
        sims: i,
        call: callPayoffSum / i,
      });
    }
  }

  return {
    call: callPayoffSum / simulations,
    put: putPayoffSum / simulations,
    convergence,
    callPayoffs,
  };
}

/* ================= GREEKS ================= */

export function asianOptionMonteCarloWithGreeks(params) {
  const epsS = params.S0 * 0.01;
  const epsVol = 0.01;

  const base = asianOptionMonteCarlo(params);

  const upS = asianOptionMonteCarlo({ ...params, S0: params.S0 + epsS });
  const downS = asianOptionMonteCarlo({ ...params, S0: params.S0 - epsS });

  const delta = (upS.call - downS.call) / (2 * epsS);

  const upVol = asianOptionMonteCarlo({ ...params, sigma: params.sigma + epsVol });
  const downVol = asianOptionMonteCarlo({ ...params, sigma: params.sigma - epsVol });

  const vega = (upVol.call - downVol.call) / (2 * epsVol);

  return { ...base, delta, vega };
}

/* ================= 2D RISK CURVES ================= */

export function generateSpotSurface(params) {
  return generateSurface(params, "S0", params.S0 * 0.7, params.S0 * 1.3, 15);
}

export function generateVolSurface(params) {
  return generateSurface(params, "sigma", 0.05, 0.6, 15);
}

export function generateTimeSurface(params) {
  return generateSurface(params, "T", 0.25, 2.0, 15);
}

function generateSurface(params, key, min, max, points) {
  const step = (max - min) / points;
  const surface = [];

  for (let i = 0; i <= points; i++) {
    const value = min + i * step;

    const result = asianOptionMonteCarlo({
      ...params,
      [key]: value,
      simulations: 600,
    });

    surface.push({
      x: value,
      y: result.call,
    });
  }

  return surface;
}

/* ================= 3D PRICE SURFACE ================= */

export function generateSpotVolSurface(params) {
  const Smin = params.S0 * 0.8;
  const Smax = params.S0 * 1.2;

  const Vmin = 0.1;
  const Vmax = 0.5;

  const N = 10;

  const Svals = [];
  const Vvals = [];
  const Z = [];

  for (let i = 0; i < N; i++) {
    Svals.push(Smin + (i / (N - 1)) * (Smax - Smin));
    Vvals.push(Vmin + (i / (N - 1)) * (Vmax - Vmin));
  }

  for (let i = 0; i < N; i++) {
    const row = [];

    for (let j = 0; j < N; j++) {
      const res = asianOptionMonteCarlo({
        ...params,
        S0: Svals[j],
        sigma: Vvals[i],
        simulations: 500,
      });

      row.push(res.call);
    }

    Z.push(row);
  }

  return { Svals, Vvals, Z };
}

/* ================= STRESS HEATMAP ================= */

export function generateStressHeatmap(params) {
  const Smin = params.S0 * 0.8;
  const Smax = params.S0 * 1.2;

  const Vmin = 0.1;
  const Vmax = 0.5;

  const N = 12;

  const Svals = [];
  const Vvals = [];
  const Z = [];

  const base = asianOptionMonteCarlo({
    ...params,
    simulations: 1000,
  }).call;

  for (let i = 0; i < N; i++) {
    Svals.push(Smin + (i / (N - 1)) * (Smax - Smin));
    Vvals.push(Vmin + (i / (N - 1)) * (Vmax - Vmin));
  }

  for (let i = 0; i < N; i++) {
    const row = [];

    for (let j = 0; j < N; j++) {
      const res = asianOptionMonteCarlo({
        ...params,
        S0: Svals[j],
        sigma: Vvals[i],
        simulations: 500,
      });

      row.push(res.call - base);
    }

    Z.push(row);
  }

  return { Svals, Vvals, Z };
}

/* ================= CRASH PATH ================= */

export function generateCrashPath(params, scenario = "gfc") {
  let spotDrop, volSpike;

  if (scenario === "gfc") {
    spotDrop = 0.45;
    volSpike = 1.2;
  } else if (scenario === "covid") {
    spotDrop = 0.35;
    volSpike = 1.5;
  } else {
    spotDrop = 0.2;
    volSpike = 0.8;
  }

  const steps = 12;
  const path = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;

    const S = params.S0 * (1 - t * spotDrop);
    const sigma = params.sigma * (1 + t * volSpike);

    const res = asianOptionMonteCarlo({
      ...params,
      S0: S,
      sigma,
      simulations: 600,
    });

    path.push({ S, sigma, call: res.call });
  }

  return path;
}