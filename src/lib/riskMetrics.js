export function computeVaR_CVaR(payoffs, alpha = 0.95) {
  const sorted = [...payoffs].sort((a, b) => a - b);

  const index = Math.floor((1 - alpha) * sorted.length);

  const varLevel = sorted[index];

  const tail = sorted.slice(0, index + 1);
  const cvarLevel =
    tail.reduce((sum, x) => sum + x, 0) / tail.length;

  return {
    VaR: varLevel,
    CVaR: cvarLevel,
  };
}