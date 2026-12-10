export function formatPolynomial(coeffs) {
  const deg = coeffs.length - 1;
  return coeffs
    .map((c, idx) => {
      if (Math.abs(c) < 1e-12) return null;
      const power = deg - idx;
      const sign = c < 0 ? ' - ' : idx === 0 ? '' : ' + ';
      const absVal = Math.abs(c);
      const coeffStr = absVal === 1 && power > 0 ? '' : absVal.toPrecision(3).replace(/\.?0+$/, '');
      const sTerm = power === 0 ? '' : power === 1 ? 's' : `s^${power}`;
      return `${sign}${coeffStr}${sTerm}`;
    })
    .filter(Boolean)
    .join('') || '0';
}

export function renderSystemSummary(tfModel, margins) {
  const tfBox = document.getElementById('tf-display');
  tfBox.innerHTML = `
    <div>N(s) = ${formatPolynomial(tfModel.numCoeffs)}</div>
    <hr style="border-color:#334155;margin:4px 0;">
    <div>D(s) = ${formatPolynomial(tfModel.denCoeffs)}</div>
  `;

  document.getElementById('metric-kb').textContent = tfModel.bodeGain.toPrecision(3);
  document.getElementById('metric-gm').textContent = margins.gainMargin;
  document.getElementById('metric-pm').textContent = margins.phaseMargin;

  const bpList = document.getElementById('breakpoint-list');
  bpList.innerHTML = '';
  if (tfModel.breakPoints.length === 0) {
    bpList.innerHTML = '<li>No finite break points</li>';
    return;
  }

  for (const bp of tfModel.breakPoints) {
    const li = document.createElement('li');
    li.textContent = `${bp.label} | Δslope: ${bp.slopeDelta > 0 ? '+' : ''}${bp.slopeDelta} dB/dec`;
    bpList.appendChild(li);
  }
}