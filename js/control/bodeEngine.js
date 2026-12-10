import { Complex } from '../math/complex.js';
import { evalPolyAndDeriv } from '../math/polynomial.js';

export function computeBodeData(tfModel, wMin, wMax, numPoints = 800) {
  const logMin = Math.log10(wMin);
  const logMax = Math.log10(wMax);
  const omegas = [];
  const exactMag = [];
  const exactPhase = [];
  const asympMag = [];
  const asympPhase = [];

  let prevPhaseDeg = null;

  for (let i = 0; i < numPoints; i++) {
    const w = Math.pow(10, logMin + (i / (numPoints - 1)) * (logMax - logMin));
    omegas.push(w);

    // 1. Exact evaluation at s = jw
    const jw = new Complex(0, w);
    const nVal = evalPolyAndDeriv(tfModel.numCoeffs, jw).p;
    const dVal = evalPolyAndDeriv(tfModel.denCoeffs, jw).p;
    const hVal = nVal.div(dVal);

    const magDb = 20 * Math.log10(Math.max(hVal.abs(), 1e-16));
    exactMag.push(magDb);

    // Unwrap phase continuously across -180/+180 boundaries
    let rawDeg = (hVal.arg() * 180) / Math.PI;
    if (prevPhaseDeg !== null) {
      while (rawDeg - prevPhaseDeg > 180) rawDeg -= 360;
      while (rawDeg - prevPhaseDeg < -180) rawDeg += 360;
    }
    prevPhaseDeg = rawDeg;
    exactPhase.push(rawDeg);

    // 2. Asymptotic magnitude & phase
    asympMag.push(evalAsymptoticMag(tfModel, w));
    asympPhase.push(evalAsymptoticPhase(tfModel, w));
  }

  const margins = estimateMargins(omegas, exactMag, exactPhase);
  return { omegas, exactMag, exactPhase, asympMag, asympPhase, margins };
}

function evalAsymptoticMag(tfModel, w) {
  let mag = 20 * Math.log10(Math.abs(tfModel.bodeGain)) + 20 * tfModel.netOrigin * Math.log10(w);
  for (const bp of tfModel.breakPoints) {
    if (w > bp.omega) {
      mag += bp.slopeDelta * Math.log10(w / bp.omega);
    }
  }
  return mag;
}

function evalAsymptoticPhase(tfModel, w) {
  let phase = (tfModel.bodeGain < 0 ? -180 : 0) + 90 * tfModel.netOrigin;
  for (const bp of tfModel.breakPoints) {
    const wStart = 0.1 * bp.omega;
    const wEnd = 10 * bp.omega;
    if (w >= wEnd) {
      phase += bp.phaseDelta;
    } else if (w > wStart) {
      // Linear interpolation across 2 decades (0.1*wb to 10*wb)
      const fraction = Math.log10(w / wStart) / 2;
      phase += bp.phaseDelta * fraction;
    }
  }
  return phase;
}

function estimateMargins(omegas, magDb, phaseDeg) {
  let gainMargin = '∞';
  let phaseMargin = '∞';

  for (let i = 1; i < omegas.length; i++) {
    // Gain crossover (0 dB crossing) -> Phase Margin
    if ((magDb[i - 1] >= 0 && magDb[i] < 0) || (magDb[i - 1] <= 0 && magDb[i] > 0)) {
      const t = -magDb[i - 1] / (magDb[i] - magDb[i - 1]);
      const pCross = phaseDeg[i - 1] + t * (phaseDeg[i] - phaseDeg[i - 1]);
      phaseMargin = `${(180 + pCross).toFixed(1)}°`;
    }
    // Phase crossover (-180 deg crossing) -> Gain Margin
    if ((phaseDeg[i - 1] >= -180 && phaseDeg[i] < -180) || (phaseDeg[i - 1] <= -180 && phaseDeg[i] > -180)) {
      const t = (-180 - phaseDeg[i - 1]) / (phaseDeg[i] - phaseDeg[i - 1]);
      const mCross = magDb[i - 1] + t * (magDb[i] - magDb[i - 1]);
      gainMargin = `${(-mCross).toFixed(1)} dB`;
    }
  }
  return { gainMargin, phaseMargin };
}