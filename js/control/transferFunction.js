import { findRoots } from '../math/polynomial.js';

const ZERO_TOL = 1e-7;

function classifyRoots(roots, type) {
  let originCount = 0;
  const realFactors = [];
  const complexFactors = [];
  const used = new Array(roots.length).fill(false);

  for (let i = 0; i < roots.length; i++) {
    if (used[i]) continue;
    const r = roots[i];

    if (r.abs() < ZERO_TOL) {
      originCount++;
      used[i] = true;
    } else if (Math.abs(r.im) < ZERO_TOL) {
      // Real root at s = r.re
      const wb = Math.abs(r.re);
      const isRHP = r.re > 0;
      realFactors.push({ type, wb, root: r.re, isRHP });
      used[i] = true;
    } else {
      // Pair with complex conjugate
      let pairIdx = -1;
      for (let j = i + 1; j < roots.length; j++) {
        if (!used[j] && Math.abs(roots[j].re - r.re) < 1e-5 && Math.abs(roots[j].im + r.im) < 1e-5) {
          pairIdx = j;
          break;
        }
      }
      used[i] = true;
      if (pairIdx !== -1) used[pairIdx] = true;

      const wn = r.abs();
      const zeta = -r.re / wn;
      const isRHP = r.re > 0;
      complexFactors.push({ type, wn, zeta, isRHP });
    }
  }

  return { originCount, realFactors, complexFactors };
}

export function analyzeTransferFunction(numCoeffs, denCoeffs) {
  const numRoots = findRoots(numCoeffs);
  const denRoots = findRoots(denCoeffs);

  const numClass = classifyRoots(numRoots, 'zero');
  const denClass = classifyRoots(denRoots, 'pole');

  // Net origin power: positive = differentiators, negative = integrators
  const netOrigin = numClass.originCount - denClass.originCount;

  // Compute Bode gain K_B: lowest-degree non-zero coeff ratio
  const lowestNum = numCoeffs[numCoeffs.length - 1 - numClass.originCount];
  const lowestDen = denCoeffs[denCoeffs.length - 1 - denClass.originCount];
  const bodeGain = lowestNum / lowestDen;

  // Collect sorted break points for plotting & labeling
  const breakPoints = [
    ...numClass.realFactors.map(f => ({
      omega: f.wb,
      kind: 'zero-1st',
      label: `ωz=${f.wb.toPrecision(3)}`,
      slopeDelta: 20,
      phaseDelta: f.isRHP ? -90 : 90,
    })),
    ...denClass.realFactors.map(f => ({
      omega: f.wb,
      kind: 'pole-1st',
      label: `ωp=${f.wb.toPrecision(3)}`,
      slopeDelta: -20,
      phaseDelta: f.isRHP ? 90 : -90,
    })),
    ...numClass.complexFactors.map(f => ({
      omega: f.wn,
      kind: 'zero-2nd',
      label: `ωnz=${f.wn.toPrecision(3)} (ζ=${f.zeta.toFixed(2)})`,
      slopeDelta: 40,
      phaseDelta: f.isRHP ? -180 : 180,
    })),
    ...denClass.complexFactors.map(f => ({
      omega: f.wn,
      kind: 'pole-2nd',
      label: `ωnp=${f.wn.toPrecision(3)} (ζ=${f.zeta.toFixed(2)})`,
      slopeDelta: -40,
      phaseDelta: f.isRHP ? 180 : -180,
    })),
  ].sort((a, b) => a.omega - b.omega);

  return {
    numCoeffs,
    denCoeffs,
    netOrigin,
    bodeGain,
    numClass,
    denClass,
    breakPoints,
  };
}