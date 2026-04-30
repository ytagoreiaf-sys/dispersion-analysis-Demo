import type { JSX } from "react";

export function MethodPanel(): JSX.Element {
  return (
    <div className="doc-wrap">
      <article className="doc-card">
        <h2>Method & Data</h2>
        <p>AmDisCalc Maritime Pro uses transparent screening equations, published ammonia constants, and openly shown assumptions. It is suitable for training and early HAZID discussion only.</p>

        <h3>Ammonia thresholds in this demo</h3>
        <table>
          <tbody>
            <tr><th>Threshold</th><th>Value</th><th>Use in tool</th></tr>
            <tr><td>AEGL-1</td><td>30 ppm</td><td>Discomfort / irritation contour</td></tr>
            <tr><td>AEGL-2</td><td>160 ppm at 60 min</td><td>Primary toxic safety-zone screening contour</td></tr>
            <tr><td>AEGL-3</td><td>1100 ppm at 60 min</td><td>Life-threatening contour</td></tr>
            <tr><td>IDLH</td><td>300 ppm</td><td>Emergency escape / respirator planning marker</td></tr>
            <tr><td>Lower flammable limit</td><td>150000 ppm</td><td>Flammable cloud screening</td></tr>
            <tr><td>Upper flammable limit</td><td>280000 ppm</td><td>Displayed in data table only</td></tr>
          </tbody>
        </table>

        <h3>Liquid release source term</h3>
        <div className="eq-block">
          m_dot_L = Cd * A * sqrt(2 * rho_L * deltaP)<br />
          A = pi * D^2 / 4<br />
          deltaP = max(0, P_supply - P_atm)
        </div>
        <p>Flash, aerosol, and rainout fractions follow a simplified screening calculation. The pool re-emission factor varies by receiving surface.</p>

        <h3>Dispersion core</h3>
        <div className="eq-block">
          sigma_y,z(x) = a * x / sqrt(1 + b * x)<br />
          C(x) = Q / (pi * u * sigma_y * sigma_z) * exp(-h^2 / (2 * sigma_z^2))<br />
          x_effective = x + x_virtual
        </div>
        <p>The virtual source term approximates initial dense-gas slumping for cold releases. It is not a replacement for validated dense-gas or computational fluid dynamics modelling.</p>

        <h3>Reference data included in the demo</h3>
        <div className="source-card"><strong>IMO ammonia fuel guidance:</strong> the tool is positioned around interim safety guidance, risk assessment, detection, containment, shutdown, and release minimisation themes.</div>
        <div className="source-card"><strong>US EPA AEGL values:</strong> ammonia 60-minute AEGL values used here are AEGL-1 30 ppm, AEGL-2 160 ppm, and AEGL-3 1100 ppm.</div>
        <div className="source-card"><strong>NIOSH values:</strong> ammonia IDLH is represented as 300 ppm; lower and upper explosive limits are represented as 15% and 28% by volume.</div>
      </article>
    </div>
  );
}

export function LimitsPanel(): JSX.Element {
  const limits = [
    ["Training and screening only.", "This demo must not be used to set operational safety zones, support class approval, or replace a competent consequence-modelling study."],
    ["No geometry-resolved ship wake.", "Superstructure, deckhouse recirculation, funnel effects, quay reflection, and nearby vessel shielding are not solved."],
    ["Simplified dense-gas treatment.", "The virtual source gives a visual and order-of-magnitude correction; it is not a full dense-gas slab model."],
    ["Humidity chemistry is advisory only.", "Ammonia-water aerosol formation is flagged but not modelled."],
    ["Pool and water interactions are simplified.", "Sea-water dissolution, heat transfer, spreading, boil-off, and aqueous ammonia toxicity to water are not dynamically solved."],
    ["Steady-state plume basis.", "Short-duration emergency shutdown releases are reported with release mass and arrival time, but transient puff dispersion and toxic-load integration are not solved."],
    ["Published constants only.", "No proprietary BASiL, FLACS, PHAST, KFX, or class-society calibration data has been copied or inferred."],
    ["Commercial use needs validation.", "Before operational use, commission independent verification against accepted dense-gas tools, field data, or computational fluid dynamics studies."]
  ];

  return (
    <div className="doc-wrap">
      <article className="doc-card">
        <h2>Limitations</h2>
        {limits.map(([title, body]) => (
          <div className="limit-card" key={title}><strong>{title}</strong> {body}</div>
        ))}
      </article>
    </div>
  );
}

export function RoadmapPanel(): JSX.Element {
  return (
    <div className="doc-wrap">
      <article className="doc-card">
        <h2>Commercial Roadmap</h2>
        <p>The credible first product is a premium training and pre-HAZID screening studio. Operational use is a validation programme, not a label change.</p>

        <h3>Sellable demo package</h3>
        <ul>
          <li>React-based offline-capable app for maritime academies, ship managers, ammonia-fuel project teams, and HAZID workshops.</li>
          <li>Instructor mode with preset cases, sensitivity exercises, report printouts, and methodology transparency.</li>
          <li>Premium visual layer with ship-specific plan views, wind-sector envelopes, elevation sketches, concentration curves, and audit trails.</li>
          <li>Commercial positioning as an open-method ammonia dispersion screening and training studio.</li>
        </ul>

        <h3>Operational product gates</h3>
        <ul>
          <li>Independent model validation against accepted dense-gas references, CFD runs, and controlled test data where available.</li>
          <li>Formal quality management: versioned equations, regression tests, locked constants, peer review, and controlled release notes.</li>
          <li>Maritime workflow hardening: scenario library, approval trail, report signatures, unit checks, input validation, and assumptions export.</li>
          <li>Engagement with class societies, insurers, flag states, ports, and industry groups before any operational claim.</li>
        </ul>
      </article>
    </div>
  );
}
