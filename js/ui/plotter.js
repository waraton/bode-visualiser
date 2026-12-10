export class BodePlotter {
  constructor(magCanvas, phaseCanvas) {
    this.magCanvas = magCanvas;
    this.phaseCanvas = phaseCanvas;
    this.state = null;
    this.hoverOmega = null;

    this.#bindEvents();
  }

  render(tfModel, bodeData, options) {
    this.state = { tfModel, bodeData, options };
    this.#drawPlot(this.magCanvas, {
      yExact: bodeData.exactMag,
      yAsymp: bodeData.asympMag,
      unit: 'dB',
      step: 20,
      zeroLine: 0,
    });
    this.#drawPlot(this.phaseCanvas, {
      yExact: bodeData.exactPhase,
      yAsymp: bodeData.asympPhase,
      unit: '°',
      step: 45,
      zeroLine: -180,
    });
  }

  #bindEvents() {
    const handleMove = e => {
      if (!this.state) return;
      const rect = e.target.getBoundingClientRect();
      const padLeft = 58;
      const padRight = 24;
      const plotW = rect.width - padLeft - padRight;
      const x = Math.min(Math.max(e.clientX - rect.left - padLeft, 0), plotW);

      const { omegas } = this.state.bodeData;
      const logMin = Math.log10(omegas[0]);
      const logMax = Math.log10(omegas[omegas.length - 1]);
      this.hoverOmega = Math.pow(10, logMin + (x / plotW) * (logMax - logMin));

      this.#updateCursorReadout();
      this.render(this.state.tfModel, this.state.bodeData, this.state.options);
    };

    const handleLeave = () => {
      this.hoverOmega = null;
      if (this.state) this.render(this.state.tfModel, this.state.bodeData, this.state.options);
    };

    [this.magCanvas, this.phaseCanvas].forEach(c => {
      c.addEventListener('mousemove', handleMove);
      c.addEventListener('mouseleave', handleLeave);
    });
  }

  #updateCursorReadout() {
    const { omegas, exactMag, exactPhase } = this.state.bodeData;
    const idx = omegas.findIndex(w => w >= this.hoverOmega);
    if (idx === -1) return;
    document.getElementById('cursor-mag').textContent =
      `ω = ${omegas[idx].toPrecision(3)} rad/s | Mag = ${exactMag[idx].toFixed(2)} dB`;
    document.getElementById('cursor-phase').textContent =
      `Phase = ${exactPhase[idx].toFixed(1)}°`;
  }

  #drawPlot(canvas, cfg) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const pad = { top: 22, right: 24, bottom: 28, left: 58 };
    const w = rect.width - pad.left - pad.right;
    const h = rect.height - pad.top - pad.bottom;

    const { omegas } = this.state.bodeData;
    const logMin = Math.log10(omegas[0]);
    const logMax = Math.log10(omegas[omegas.length - 1]);

    const allY = [...cfg.yExact, ...cfg.yAsymp];
    const yMin = Math.floor(Math.min(...allY) / cfg.step) * cfg.step - cfg.step;
    const yMax = Math.ceil(Math.max(...allY) / cfg.step) * cfg.step + cfg.step;

    const toX = omega => pad.left + ((Math.log10(omega) - logMin) / (logMax - logMin)) * w;
    const toY = val => pad.top + ((yMax - val) / (yMax - yMin)) * h;

    // Clear background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Draw semilogarithmic vertical grid lines
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    for (let dec = Math.floor(logMin); dec <= Math.ceil(logMax); dec++) {
      for (let m = 1; m <= 9; m++) {
        const freq = m * Math.pow(10, dec);
        if (freq < omegas[0] || freq > omegas[omegas.length - 1]) continue;
        const x = toX(freq);
        ctx.strokeStyle = m === 1 ? '#334155' : '#1e293b';
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + h);
        ctx.stroke();

        if (m === 1) {
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`10^${dec}`, x, pad.top + h + 16);
        }
      }
    }

    // Draw horizontal grid lines
    ctx.textAlign = 'right';
    for (let yVal = yMin; yVal <= yMax; yVal += cfg.step) {
      const y = toY(yVal);
      ctx.strokeStyle = yVal === cfg.zeroLine ? '#64748b' : '#1e293b';
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + w, y);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`${yVal}${cfg.unit}`, pad.left - 8, y + 4);
    }

    // Break-point vertical markers & staggered labels
    if (this.state.options.showBreaks) {
      this.state.tfModel.breakPoints.forEach((bp, idx) => {
        if (bp.omega < omegas[0] || bp.omega > omegas[omegas.length - 1]) return;
        const x = toX(bp.omega);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + h);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#fbbf24';
        ctx.textAlign = 'left';
        const staggerY = pad.top + 14 + (idx % 3) * 14;
        ctx.fillText(bp.label, x + 4, staggerY);
      });
    }

    // Asymptotic curve
    if (this.state.options.showAsymp) {
      this.#strokeCurve(ctx, omegas, cfg.yAsymp, toX, toY, '#f43f5e', [6, 4]);
    }

    // Exact curve
    if (this.state.options.showExact) {
      this.#strokeCurve(ctx, omegas, cfg.yExact, toX, toY, '#38bdf8', []);
    }

    // Interactive cursor crosshair
    if (this.hoverOmega !== null) {
      const x = toX(this.hoverOmega);
      ctx.strokeStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + h);
      ctx.stroke();
    }
  }

  #strokeCurve(ctx, omegas, yVals, toX, toY, color, dash) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash(dash);
    ctx.beginPath();
    omegas.forEach((w, i) => {
      const x = toX(w);
      const y = toY(yVals[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  }
}