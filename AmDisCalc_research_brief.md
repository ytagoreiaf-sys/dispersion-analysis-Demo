# AmDisCalc Maritime Pro v2 - Research Brief

Date checked: 30 April 2026

## Product Position

AmDisCalc should be sold first as a premium maritime ammonia dispersion **training and early HAZID screening** studio. It should not be sold as an operational safety-zone approval tool until it has independent validation, formal quality control, and class/flag/port acceptance.

The strongest commercial angle is the gap between:

- LNG has a recognised SGMF BASiL workflow for controlled-zone reporting.
- Ammonia-fuelled ships now have IMO guidance and SGMF bunkering guidance, but a transparent ammonia-specific BASiL-equivalent calculation tool is still a market opportunity.
- Ship managers, ports, training centres, and alternative-fuel project teams need fast visual tools before commissioning full CFD or specialist consequence modelling.

## Research Findings

1. IMO now lists ammonia under alternative-fuel safety guidance with **MSC.1/Circ.1687** as the interim guideline for ships using ammonia as fuel.
2. MSC.1/Circ.1687 is dated **26 February 2025** and was approved after MSC 109. It explicitly states the guideline is provisional and goal-based, with future revision expected as operating experience grows.
3. MSC.1/Circ.1687 defines ammonia source of release, toxic area, toxic space, and enclosed space. It requires risk assessment, release-source minimisation, detection, containment, control, alarm, monitoring, shutdown, and safe bunkering arrangements.
4. SGMF publicly sells BASiL for LNG controlled-zone reporting. Published prices found: **GBP 15,000** for non-member one-year unlimited BASiL and **GBP 950** for a single non-member report.
5. SGMF lists **FP23-01 Ammonia - Safety and Operational Guidelines - Bunkering**, whose shop description says it draws on LNG bunkering, ammonia marine transport, and shoreside ammonia industry experience.
6. US EPA AEGL ammonia values are final. The tool uses 60-minute values: AEGL-1 30 ppm, AEGL-2 160 ppm, AEGL-3 1100 ppm.
7. NIOSH lists ammonia IDLH at 300 ppm, lower explosive limit 15%, and upper explosive limit 28%.

## Software Generated

Created:

- `AmDisCalc_Maritime_Pro_v2.html`

Key features:

- Single self-contained offline HTML file.
- Dark marine operations-console interface.
- Animated plan-view release footprint.
- Vessel layout inputs modelled after BASiL-style workflow.
- Bunker hose rupture, vent mast, deck pool, water-side spill, fuel preparation room, and custom release presets.
- Wind-speed, stability, humidity, wind direction, and wind-sector envelope controls.
- KPI cards for airborne rate, AEGL-2, AEGL-3, IDLH, LFL, and severity class.
- Elevation sketch, concentration curve, wind-sector sweep, threshold results table, and audit trail.
- Scenario compare board.
- Local JSON export/import.
- Print report view.
- Method, limitations, and commercial roadmap tabs.

## Verification Notes

Completed:

- Full embedded JavaScript syntax validation passed.
- Lightweight DOM/runtime harness exercised the default bunker rupture scenario and the confined fuel preparation room scenario.
- Confirmed the file contains no `fetch()` or `localStorage` use.
- Confirmed the training-only warning and output watermarks are present.

Blocked:

- Playwright screenshot verification could not complete because the bundled Playwright browser cache was missing and system Chrome was blocked by macOS sandbox permissions for Crashpad support files.

## Sources Used

- IMO Future Fuels and Technology, "Safety guidelines": https://futurefuels.imo.org/safety-guidelines/
- IMO MSC.1/Circ.1687, "Interim Guidelines for the Safety of Ships Using Ammonia as Fuel": https://futurefuels.imo.org/wp-content/uploads/2025/10/MSC.1-Circ.1687-Interim-Guidelines-For-The-Safety-Of-Ships-Using-Ammonia-As-Fuel-Secretariat.pdf
- SGMF Shop, BASiL and ammonia bunkering publications: https://sgmf.info/shop/
- US EPA AEGL ammonia results: https://www.epa.gov/aegl/ammonia-results-aegl-program
- NIOSH IDLH ammonia page: https://www.cdc.gov/niosh/idlh/7664417.html
- NIOSH Pocket Guide to Chemical Hazards - Ammonia: https://www.cdc.gov/niosh/npg/npgd0028.html
