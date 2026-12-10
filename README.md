# Interactive Bode Plot Visualizer & Asymptotic Analyzer

A browser-based control systems engineering tool that computes and renders semilogarithmic Bode magnitude and phase diagrams for arbitrary continuous-time linear time-invariant (LTI) transfer functions:

$$H(s) = \frac{N(s)}{D(s)}$$

The application plots both the exact frequency response and piecewise-linear asymptotic approximations, automatically extracts poles, zeros, and damping ratios, labels all corner (break) frequencies, and computes stability margins.

---

## Key Features

* **Flexible Polynomial Input:** Accepts descending-power coefficient arrays for numerator $N(s)$ and denominator $D(s)$ using comma, space, or bracket-delimited notation.
* **Automatic Root Extraction & Standard Bode Factorization:**
* Uses the Aberth-Ehrlich simultaneous root-finding method to solve for real, complex-conjugate, origin ($s=0$), and Right-Half-Plane (non-minimum phase) roots.
* Converts transfer functions between expanded polynomial form and standard Bode form:

$$K_B \frac{\prod (1 + s/\omega_z)}{\prod (1 + s/\omega_p)}$$




* **Dual Semilogarithmic Canvas Renderer:**
* **Magnitude Plot ($\text{dB}$ vs. $\log_{10}\omega$):** Displays exact $20\log_{10}\vert{}H(j\omega)\vert{}$ alongside piecewise-linear asymptotic segments ($\pm 20\text{ dB/dec}$ per real root, $\pm 40\text{ dB/dec}$ per complex pair).
* **Phase Plot ($\text{deg}$ vs. $\log_{10}\omega$):** Displays continuous unwrapped phase alongside standard 2-decade straight-line phase approximations ($0.1\omega_b$ to $10\omega_b$, with $\pm 45^\circ/\text{dec}$ and $\pm 90^\circ/\text{dec}$ slopes).


* **Collision-Avoided Break Point Annotations:** Automatically marks and labels corner frequencies ($\omega_z, \omega_p, \omega_n$) on both magnitude and phase subplots, including multiplicity indicators ($\times m$) and RHP tags.
* **Stability & System Metrics:** Computes Bode gain $K_B$ (in linear and $\text{dB}$ units) and initial low-frequency roll-off slope. Estimates Phase Margin (PM) at the gain crossover frequency ($0\text{ dB}$) and Gain Margin (GM) at the phase crossover frequency ($-180^\circ$).
* **Interactive Exploration & Export:**
* Hover or touch anywhere on the plot for a synchronized crosshair and real-time readout of $\omega$ ($\text{rad/s}$), $f$ ($\text{Hz}$), actual vs. asymptotic magnitude, and actual vs. asymptotic phase.
* Toggle visibility of actual curves, asymptotic approximations, break labels, and $0.1\omega_b / 10\omega_b$ phase transition ticks.
* Export high-DPI plots directly to PNG.



---

## Getting Started

### Running Locally

No build step, package manager, or backend server is required. Everything is self-contained in a single HTML file:

1. Download or clone `bode_visualizer.html`.
2. Open `bode_visualizer.html` in any modern web browser (Chrome, Firefox, Edge, Safari).

> **Note:** An active internet connection is used on first load to fetch Tailwind CSS and Google Fonts from their CDNs.

---

## Usage Guide

1. **Enter Transfer Function Coefficients:**
Enter coefficients in descending powers of $s$ from highest power down to $s^0$.
**Example:** For $H(s) = \frac{100s + 1000}{s^2 + 110s + 1000}$:
* **Numerator $N(s)$:** `100, 1000`
* **Denominator $D(s)$:** `1, 110, 1000`


Alternatively, select one of the built-in **Preset Systems** (Lead-Lag, First-Order Low-Pass, Underdamped Second-Order, Type-1 Integrator, Non-Minimum Phase RHP Zero, Resonant Notch, or 3rd-Order Multi-Break).
2. **Configure Frequency Bounds:**
Leave **Auto-scale** checked to automatically frame all corner frequencies with decade padding, or uncheck it to specify custom $\omega_{\min}$ and $\omega_{\max}$ values in $\text{rad/s}$.
3. **Inspect Symbolic Form & Roots:**
Click **Show Standard Bode Form** in the **Symbolic Representation** panel to view the normalized time-constant factorization.
4. **Review System Metrics:**
Check the **System Characteristics** panel for extracted poles, zeros, damping ratios ($\zeta$), and stability margins.

---

## Mathematical Conventions

### Asymptotic Magnitude

* **Initial Level & Slope:** Starts at $20\log_{10}\vert{}K_B\vert{} + 20k\log_{10}(\omega)$, where $k$ is the net number of zeros minus poles at the origin.
* **Slope Changes at Break Frequencies ($\omega_b$ or $\omega_n$):**
* **Simple zero:** $+20\text{ dB/dec}$
* **Simple pole:** $-20\text{ dB/dec}$
* **Complex zero pair:** $+40\text{ dB/dec}$
* **Complex pole pair:** $-40\text{ dB/dec}$



### Asymptotic Phase

* **Initial Phase:** Starts at $90^\circ \cdot k$ (shifted by $-180^\circ$ if $K_B < 0$).
* **2-Decade Linear Approximation ($0.1\omega_b$ to $10\omega_b$):**

| Factor Type | Phase Slope | Total Phase Change |
| --- | --- | --- |
| LHP Zero / RHP Pole | $+45^\circ/\text{dec}$ | $+90^\circ$ |
| LHP Pole / RHP Zero | $-45^\circ/\text{dec}$ | $-90^\circ$ |
| Complex Conjugate Pair | $\pm 90^\circ/\text{dec}$ | $\pm 180^\circ$ |

---

## Project Structure

```mermaid
---
config:
    layout: elk
---
flowchart LR
    root["BODE-VISUALISER\nProject root directory"]

    root --> css["css/\nStylesheet directory"]
    css --> styles["styles.css\nCustom layout, typography & visual styling"]

    root --> js["js/\nApplication source modules"]
    js --> main["main.js\nApplication entry point, state & event wiring"]

    js --> control["control/\nControl systems & frequency-domain logic"]
    control --> transfer["transferFunction.js\nPolynomial parsing, poles/zeros & Bode factorization"]
    control --> bode["bodeEngine.js\nExact & asymptotic magnitude/phase & stability margins"]

    js --> math["math/\nNumerical & algebraic utilities"]
    math --> complex["complex.js\nComplex arithmetic & phase handling"]
    math --> polynomial["polynomial.js\nPolynomial evaluation & Aberth-Ehrlich root solver"]

    js --> ui["ui/\nPresentation, plotting & export layer"]
    ui --> plotter["plotter.js\nDual semilogarithmic HTML5 Canvas renderer, crosshair & PNG export"]
    ui --> formatter["formatter.js\nSymbolic equations, break-point labels & metric formatting"]

    root --> index["index.html\nMain UI shell, presets, inputs & CDN dependencies"]
    root --> readme["README.md\nProject overview, usage guide & math conventions"]
```