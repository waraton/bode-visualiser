import { parseCoefficients } from './math/polynomial.js';
import { analyzeTransferFunction } from './control/transferFunction.js';
import { computeBodeData } from './control/bodeEngine.js';
import { renderSystemSummary } from './ui/formatter.js';
import { BodePlotter } from './ui/plotter.js';

const PRESETS = {
  'lead-lag': { num: '10, 100', den: '1, 101, 100', wMin: 0.01, wMax: 1000 },
  'second-order': { num: '100', den: '1, 4, 100', wMin: 0.1, wMax: 1000 },
  'type1': { num: '50, 100', den: '1, 20, 0', wMin: 0.01, wMax: 1000 },
  'non-min-phase': { num: '-1, 10', den: '1, 12, 20', wMin: 0.1, wMax: 1000 },
};

const plotter = new BodePlotter(
  document.getElementById('mag-canvas'),
  document.getElementById('phase-canvas')
);

function updateApplication() {
  const errEl = document.getElementById('error-msg');
  errEl.hidden = true;

  try {
    const numCoeffs = parseCoefficients(document.getElementById('num-input').value);
    const denCoeffs = parseCoefficients(document.getElementById('den-input').value);
    const wMin = parseFloat(document.getElementById('w-min').value);
    const wMax = parseFloat(document.getElementById('w-max').value);

    if (!(wMin > 0 && wMax > wMin)) {
      throw new Error('Frequency bounds must satisfy 0 < ω_min < ω_max.');
    }

    const tfModel = analyzeTransferFunction(numCoeffs, denCoeffs);
    const bodeData = computeBodeData(tfModel, wMin, wMax);

    renderSystemSummary(tfModel, bodeData.margins);
    plotter.render(tfModel, bodeData, {
      showExact: document.getElementById('toggle-exact').checked,
      showAsymp: document.getElementById('toggle-asymp').checked,
      showBreaks: document.getElementById('toggle-breaks').checked,
    });
  } catch (err) {
    errEl.textContent = err.message;
    errEl.hidden = false;
  }
}

// Event Wiring
document.getElementById('plot-btn').addEventListener('click', updateApplication);

['toggle-exact', 'toggle-asymp', 'toggle-breaks'].forEach(id => {
  document.getElementById(id).addEventListener('change', updateApplication);
});

document.getElementById('preset-select').addEventListener('change', e => {
  const preset = PRESETS[e.target.value];
  if (!preset) return;
  document.getElementById('num-input').value = preset.num;
  document.getElementById('den-input').value = preset.den;
  document.getElementById('w-min').value = preset.wMin;
  document.getElementById('w-max').value = preset.wMax;
  updateApplication();
});

window.addEventListener('resize', updateApplication);

// Initial render
updateApplication();