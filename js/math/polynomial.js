import { Complex } from './complex.js';

export function parseCoefficients(inputStr) {
  const parts = inputStr
    .split(/[\s,]+/)
    .map(s => s.trim())
    .filter(Boolean);

  if (parts.length === 0) throw new Error('Coefficient list cannot be empty.');

  const coeffs = parts.map(Number);
  if (coeffs.some(Number.isNaN)) {
    throw new Error('All coefficients must be valid numbers.');
  }

  // Strip leading zeros while keeping at least one element
  while (coeffs.length > 1 && Math.abs(coeffs[0]) < 1e-15) {
    coeffs.shift();
  }
  return coeffs;
}

export function evalPolyAndDeriv(coeffs, z) {
  let p = new Complex(coeffs[0], 0);
  let dp = new Complex(0, 0);

  for (let i = 1; i < coeffs.length; i++) {
    dp = dp.mul(z).add(p);
    p = p.mul(z).add(new Complex(coeffs[i], 0));
  }
  return { p, dp };
}

export function findRoots(coeffs) {
  const n = coeffs.length - 1;
  if (n <= 0) return [];

  // Normalize to monic polynomial
  const monic = coeffs.map(c => c / coeffs[0]);

  // Cauchy bound for initial radius
  const radius = 1 + Math.max(...monic.slice(1).map(Math.abs));
  const roots = Array.from({ length: n }, (_, k) => {
    const angle = (2 * Math.PI * k) / n + 0.13;
    return new Complex(radius * Math.cos(angle), radius * Math.sin(angle));
  });

  // Aberth-Ehrlich simultaneous iteration
  const maxIter = 500;
  for (let iter = 0; iter < maxIter; iter++) {
    let maxStep = 0;
    for (let i = 0; i < n; i++) {
      const { p, dp } = evalPolyAndDeriv(monic, roots[i]);
      if (p.abs() < 1e-14) continue;

      const newton = p.div(dp);
      let sum = new Complex(0, 0);
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          sum = sum.add(new Complex(1, 0).div(roots[i].sub(roots[j])));
        }
      }
      const denom = new Complex(1, 0).sub(newton.mul(sum));
      const offset = newton.div(denom);
      roots[i] = roots[i].sub(offset);
      maxStep = Math.max(maxStep, offset.abs());
    }
    if (maxStep < 1e-13) break;
  }

  return roots.map(r => (Math.abs(r.im) < 1e-9 ? new Complex(r.re, 0) : r));
}