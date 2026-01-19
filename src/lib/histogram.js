export function buildHistogram(data, bins = 20) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const width = (max - min) / bins;

  const buckets = Array.from({ length: bins }, (_, i) => ({
    x: min + i * width,
    count: 0,
  }));

  for (const val of data) {
    const index = Math.min(
      Math.floor((val - min) / width),
      bins - 1
    );
    buckets[index].count++;
  }

  return buckets;
}