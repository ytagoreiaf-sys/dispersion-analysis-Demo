export type ScenarioId =
  | "bunker_rupture"
  | "vent_mast"
  | "deck_pool"
  | "water_spill"
  | "fuel_prep_room"
  | "custom";

export type StabilityClass = "A" | "B" | "C" | "D" | "E" | "F";
export type SurfaceType = "water" | "steel" | "concrete";
export type ConfigurationType = "parallel" | "bow_to_stern" | "truck_to_ship" | "terminal_to_ship";
export type SeverityClass = "Low" | "Moderate" | "High" | "Critical";
export type ThresholdKey = "AEGL1" | "AEGL2" | "AEGL3" | "IDLH" | "LFL";

export interface ScenarioField {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export interface ScenarioSpec {
  label: string;
  shortLabel: string;
  hint: string;
  fields: ScenarioField[];
  confined?: boolean;
}

export interface ProjectState {
  projectName: string;
  locationName: string;
  runDescription: string;
}

export interface LayoutState {
  shipLength: number;
  shipBeam: number;
  deckHeight: number;
  manifoldFromBow: number;
  vesselGap: number;
  configuration: ConfigurationType;
}

export interface AtmosphereState {
  wind: number;
  windDir: number;
  sectorWidth: number;
  stability: StabilityClass;
  ambientTemp: number;
  humidity: number;
  surface: SurfaceType;
}

export type SourceInputs = Record<string, number>;

export interface CaseState {
  project: ProjectState;
  scenario: ScenarioId;
  source: SourceInputs;
  layout: LayoutState;
  atmos: AtmosphereState;
}

export interface ConfinedData {
  Css: number;
  tau: number;
  tAEGL1: number;
  tAEGL2: number;
  tAEGL3: number;
  tIDLH: number;
  tLFL: number;
  V: number;
  ach: number;
}

export interface SourceResult {
  mode: ScenarioId;
  label: string;
  Q: number;
  D0: number;
  height: number;
  rhoRelease: number;
  TRelease: number;
  duration: number;
  notes: string[];
  warnings: string[];
  liquidRate?: number;
  confined: boolean;
  confinedData?: ConfinedData;
}

export interface CurveResult {
  xs: number[];
  ppms: number[];
  xv: number;
  maxX: number;
}

export interface DistanceResult {
  distance: number;
  beyond: boolean;
}

export interface ThresholdRow {
  key: ThresholdKey;
  name: string;
  ppm: number;
  value: DistanceResult | number | null;
  kind: "distance" | "time";
}

export interface AuditItem {
  tone: "ok" | "warn" | "hot";
  text: string;
}

export interface RunResult {
  project: ProjectState;
  scenario: ScenarioId;
  source: SourceResult;
  atmos: AtmosphereState & { u: number; TK: number };
  layout: LayoutState;
  curve: CurveResult | null;
  distances: Record<ThresholdKey, DistanceResult | null>;
  timestamp: string;
  severity: SeverityClass;
  rows: ThresholdRow[];
  audit: AuditItem[];
}

export interface CompareSnapshot {
  id: string;
  label: string;
  Q: number;
  className: SeverityClass;
  values: {
    AEGL2: number;
    AEGL3: number;
    LFL: number;
    kind: "distance" | "time";
  };
}

export const NH3 = {
  M: 17.031,
  Tboil: 239.81,
  Hvap: 1370e3,
  Cp_L: 4700,
  rho_L_boil: 681.9,
  rho_L_20C: 603,
  rho_vap_boil: 0.86,
  Pvap_20C_Pa: 857e3
} as const;

export const AIR = { M: 28.97, R: 8.314 } as const;

export const THRESHOLDS: Record<ThresholdKey | "UFL", number> = {
  AEGL1: 30,
  AEGL2: 160,
  AEGL3: 1100,
  IDLH: 300,
  LFL: 150000,
  UFL: 280000
};

export const THRESHOLD_META: Record<ThresholdKey, { name: string; color: string; description: string }> = {
  AEGL1: { name: "AEGL-1", color: "#f2b84b", description: "30 ppm" },
  AEGL2: { name: "AEGL-2", color: "#df7a3a", description: "160 ppm" },
  AEGL3: { name: "AEGL-3", color: "#c44433", description: "1100 ppm" },
  IDLH: { name: "IDLH", color: "#6b6fb9", description: "300 ppm" },
  LFL: { name: "LFL", color: "#0f8f8a", description: "15% v/v" }
};

export const STABILITY: Record<StabilityClass, { ay: number; by: number; az: number; bz: number; label: string }> = {
  A: { ay: 0.22, by: 0.0001, az: 0.2, bz: 0, label: "Very unstable" },
  B: { ay: 0.16, by: 0.0001, az: 0.12, bz: 0, label: "Unstable" },
  C: { ay: 0.11, by: 0.0001, az: 0.08, bz: 0.0002, label: "Slightly unstable" },
  D: { ay: 0.08, by: 0.0001, az: 0.06, bz: 0.0015, label: "Neutral" },
  E: { ay: 0.06, by: 0.0001, az: 0.03, bz: 0.0003, label: "Slightly stable" },
  F: { ay: 0.04, by: 0.0001, az: 0.016, bz: 0.0003, label: "Stable night" }
};

export const SCENARIOS: Record<ScenarioId, ScenarioSpec> = {
  bunker_rupture: {
    label: "Bunker hose full-bore rupture",
    shortLabel: "Hose rupture",
    hint: "Pressure-liquefied ammonia release through a transfer hose at the manifold.",
    fields: [
      { id: "D", label: "Hose internal diameter", value: 75, min: 25, max: 300, step: 5, unit: "mm" },
      { id: "P", label: "Supply pressure", value: 10, min: 1.1, max: 30, step: 0.5, unit: "bar abs" },
      { id: "T", label: "Supply temperature", value: 20, min: -40, max: 45, step: 1, unit: "C" },
      { id: "Cd", label: "Discharge coefficient", value: 0.61, min: 0.5, max: 0.98, step: 0.01 },
      { id: "h", label: "Release height above water", value: 15, min: 0.5, max: 50, step: 0.5, unit: "m" },
      { id: "esd", label: "Emergency shutdown time", value: 10, min: 2, max: 300, step: 1, unit: "s" }
    ]
  },
  vent_mast: {
    label: "Vent mast / pressure relief valve",
    shortLabel: "Vent mast",
    hint: "Steady gaseous ammonia release from a mast or pressure relief line.",
    fields: [
      { id: "mdot", label: "Vent mass flow", value: 0.5, min: 0.01, max: 80, step: 0.1, unit: "kg/s" },
      { id: "Trel", label: "Vent gas temperature", value: -30, min: -40, max: 80, step: 1, unit: "C" },
      { id: "diameter", label: "Vent outlet diameter", value: 0.15, min: 0.02, max: 2, step: 0.01, unit: "m" },
      { id: "h", label: "Vent tip height above water", value: 24, min: 2, max: 80, step: 0.5, unit: "m" }
    ]
  },
  deck_pool: {
    label: "Deck pool evaporation",
    shortLabel: "Deck pool",
    hint: "Liquid ammonia spill on a steel deck with heat-transfer-limited evaporation.",
    fields: [
      { id: "mdot", label: "Liquid spill rate to deck", value: 2, min: 0.1, max: 100, step: 0.1, unit: "kg/s" },
      { id: "Tdeck", label: "Deck temperature", value: 25, min: -10, max: 70, step: 1, unit: "C" },
      { id: "hconv", label: "Heat-transfer coefficient", value: 50, min: 10, max: 500, step: 5, unit: "W/m2K" },
      { id: "duration", label: "Spill duration", value: 60, min: 5, max: 1800, step: 5, unit: "s" },
      { id: "h", label: "Vapour release height", value: 2, min: 0.2, max: 20, step: 0.2, unit: "m" }
    ]
  },
  water_spill: {
    label: "Water-side spill / dissolving pool",
    shortLabel: "Water spill",
    hint: "Screening approximation for ammonia falling to sea water.",
    fields: [
      { id: "mdot", label: "Liquid spill rate to water", value: 5, min: 0.1, max: 150, step: 0.1, unit: "kg/s" },
      { id: "evapFrac", label: "Prompt evaporated fraction", value: 0.2, min: 0.02, max: 0.8, step: 0.01 },
      { id: "duration", label: "Spill duration", value: 60, min: 5, max: 1800, step: 5, unit: "s" },
      { id: "h", label: "Release height above water", value: 0.8, min: 0.1, max: 10, step: 0.1, unit: "m" }
    ]
  },
  fuel_prep_room: {
    label: "Fuel preparation room leak",
    shortLabel: "Fuel room",
    hint: "Well-mixed confined-space calculation with mechanical ventilation and alarm thresholds.",
    confined: true,
    fields: [
      { id: "mdot", label: "Leak rate", value: 0.05, min: 0.001, max: 10, step: 0.001, unit: "kg/s" },
      { id: "volume", label: "Room volume", value: 240, min: 20, max: 8000, step: 10, unit: "m3" },
      { id: "ach", label: "Ventilation rate", value: 30, min: 5, max: 120, step: 1, unit: "ACH" },
      { id: "Trel", label: "Leak gas temperature", value: -20, min: -40, max: 80, step: 1, unit: "C" }
    ]
  },
  custom: {
    label: "Custom effective airborne release",
    shortLabel: "Custom source",
    hint: "Direct entry of effective airborne ammonia rate from another source-term calculation.",
    fields: [
      { id: "Q", label: "Effective airborne rate", value: 1, min: 0.01, max: 250, step: 0.01, unit: "kg/s" },
      { id: "D0", label: "Effective source diameter", value: 0.2, min: 0.01, max: 12, step: 0.01, unit: "m" },
      { id: "h", label: "Release height above water", value: 8, min: 0.1, max: 80, step: 0.1, unit: "m" },
      { id: "Trel", label: "Release temperature", value: -20, min: -40, max: 80, step: 1, unit: "C" },
      { id: "duration", label: "Release duration", value: 120, min: 1, max: 3600, step: 1, unit: "s" }
    ]
  }
};

export const CONFIGURATION_LABELS: Record<ConfigurationType, string> = {
  parallel: "Ship-to-ship parallel",
  bow_to_stern: "Bow-to-stern offset",
  truck_to_ship: "Truck-to-ship / quay",
  terminal_to_ship: "Terminal-to-ship"
};

export const SURFACE_LABELS: Record<SurfaceType, string> = {
  water: "Sea water",
  steel: "Steel deck",
  concrete: "Concrete quay"
};

export const WIND_DIRECTIONS = [
  { value: 0, label: "N" },
  { value: 45, label: "NE" },
  { value: 90, label: "E" },
  { value: 135, label: "SE" },
  { value: 180, label: "S" },
  { value: 225, label: "SW" },
  { value: 270, label: "W" },
  { value: 315, label: "NW" }
] as const;

export function scenarioDefaults(scenario: ScenarioId): SourceInputs {
  return Object.fromEntries(SCENARIOS[scenario].fields.map(field => [field.id, field.value]));
}

export const DEFAULT_CASE: CaseState = {
  project: {
    projectName: "Ammonia STS bunker drill - draft case",
    locationName: "Pilot port / training berth",
    runDescription: "Ship-to-ship ammonia bunkering release screening for training and HAZID discussion."
  },
  scenario: "bunker_rupture",
  source: scenarioDefaults("bunker_rupture"),
  layout: {
    shipLength: 225,
    shipBeam: 32,
    deckHeight: 15,
    manifoldFromBow: 118,
    vesselGap: 5,
    configuration: "parallel"
  },
  atmos: {
    wind: 3,
    windDir: 90,
    sectorWidth: 30,
    stability: "D",
    ambientTemp: 20,
    humidity: 75,
    surface: "steel"
  }
};

export const DEMO_CASE: CaseState = {
  ...DEFAULT_CASE,
  project: {
    projectName: "STS ammonia bunker drill - demo berth",
    locationName: "Training berth",
    runDescription: "High-visibility demonstration case for ammonia bunkering HAZID workshop.",
    
  },
  source: { D: 75, P: 10, T: 20, Cd: 0.61, h: 15, esd: 10 },
  atmos: { ...DEFAULT_CASE.atmos, wind: 2.5, windDir: 90, sectorWidth: 30, stability: "D", humidity: 78 }
};

export function calculateRun(caseState: CaseState): RunResult {
  const atmos = {
    ...caseState.atmos,
    u: Math.max(0.1, caseState.atmos.wind),
    TK: caseState.atmos.ambientTemp + 273.15
  };
  const source = buildSource(caseState, atmos);
  const curve = source.confined ? null : curveFor(source, atmos);
  const distances: Record<ThresholdKey, DistanceResult | null> = {
    AEGL1: curve ? distanceTo(curve, THRESHOLDS.AEGL1) : null,
    AEGL2: curve ? distanceTo(curve, THRESHOLDS.AEGL2) : null,
    AEGL3: curve ? distanceTo(curve, THRESHOLDS.AEGL3) : null,
    IDLH: curve ? distanceTo(curve, THRESHOLDS.IDLH) : null,
    LFL: curve ? distanceTo(curve, THRESHOLDS.LFL) : null
  };

  const runBase = {
    project: caseState.project,
    scenario: caseState.scenario,
    source,
    atmos,
    layout: caseState.layout,
    curve,
    distances,
    timestamp: new Date().toISOString()
  };
  const severity = classify(runBase);
  const rows = thresholdRows(runBase);
  const audit = auditItems(runBase, severity);

  return { ...runBase, severity, rows, audit };
}

function buildSource(caseState: CaseState, atmos: RunResult["atmos"]): SourceResult {
  const mode = caseState.scenario;
  const scenario = SCENARIOS[mode];
  const source = caseState.source;
  const notes: string[] = [];
  const warnings: string[] = [];
  const input = (id: string) => numberFromSource(scenario, source, id);

  if (mode === "bunker_rupture") {
    const D = input("D") / 1000;
    const P = input("P");
    const T = input("T");
    const Cd = input("Cd");
    const h = input("h");
    const esd = input("esd");
    const A = Math.PI * Math.pow(D / 2, 2);
    const dP = Math.max(0, (P - 1.013) * 1e5);
    const rhoL = T < 0 ? NH3.rho_L_boil : NH3.rho_L_20C;
    const mLiquid = Cd * A * Math.sqrt(2 * rhoL * dP);
    const TK = T + 273.15;
    const fFlash = Math.min(1, NH3.Cp_L * Math.max(0, TK - NH3.Tboil) / NH3.Hvap);
    const fAero = Math.min(1, 2 * fFlash);
    const fAir = Math.min(1, fFlash + fAero);
    const poolFactor = atmos.surface === "water" ? 0.2 : atmos.surface === "concrete" ? 0.45 : 0.6;
    const poolRate = mLiquid * (1 - fAir) * poolFactor;
    const Q = mLiquid * fAir + poolRate;

    notes.push(`Liquid release ${mLiquid.toFixed(2)} kg/s through ${(D * 1000).toFixed(0)} mm hose`);
    notes.push(`Flash ${(fFlash * 100).toFixed(1)}%, aerosol ${(fAero * 100).toFixed(1)}%, pool re-emission ${poolFactor.toFixed(2)}`);
    notes.push(`Estimated release before ESD ${(mLiquid * esd).toFixed(0)} kg`);
    if (atmos.surface === "water") warnings.push("Sea-water dissolution is simplified; aqueous cloud and environmental effects are not modelled.");

    return {
      mode,
      label: scenario.label,
      Q,
      D0: D,
      height: h,
      rhoRelease: NH3.rho_vap_boil,
      TRelease: NH3.Tboil,
      duration: esd,
      notes,
      warnings,
      liquidRate: mLiquid,
      confined: false
    };
  }

  if (mode === "vent_mast") {
    const mdot = input("mdot");
    const TK = input("Trel") + 273.15;
    const rho = gasDensityNH3(TK);
    notes.push(`Vent mass flow ${mdot.toFixed(2)} kg/s; gas density ${rho.toFixed(3)} kg/m3`);

    return {
      mode,
      label: scenario.label,
      Q: mdot,
      D0: input("diameter"),
      height: input("h"),
      rhoRelease: rho,
      TRelease: TK,
      duration: Infinity,
      notes,
      warnings,
      confined: false
    };
  }

  if (mode === "deck_pool") {
    const mdot = input("mdot");
    const dT = Math.max(1, input("Tdeck") - -33.34);
    const evapFlux = input("hconv") * dT / NH3.Hvap;
    const area = mdot / Math.max(evapFlux, 1e-9);
    const radius = Math.sqrt(area / Math.PI);

    notes.push(`Deck evaporation flux ${(evapFlux * 1000).toFixed(3)} g/s/m2`);
    notes.push(`Equivalent pool radius ${radius.toFixed(1)} m and area ${area.toFixed(0)} m2`);

    return {
      mode,
      label: scenario.label,
      Q: mdot,
      D0: Math.max(0.2, 2 * radius),
      height: input("h"),
      rhoRelease: NH3.rho_vap_boil,
      TRelease: NH3.Tboil,
      duration: input("duration"),
      notes,
      warnings,
      confined: false
    };
  }

  if (mode === "water_spill") {
    const mdot = input("mdot");
    const evapFrac = clamp(input("evapFrac"), 0, 1);
    const Q = mdot * evapFrac;

    notes.push(`Water-side release assumes ${(evapFrac * 100).toFixed(0)}% prompt evaporation and ${((1 - evapFrac) * 100).toFixed(0)}% dissolution/rainout.`);
    warnings.push("Water interaction is a high-uncertainty training approximation; validate with specialist ammonia spill modelling.");

    return {
      mode,
      label: scenario.label,
      Q,
      D0: Math.max(0.2, Math.sqrt(mdot)),
      height: input("h"),
      rhoRelease: NH3.rho_vap_boil,
      TRelease: NH3.Tboil,
      duration: input("duration"),
      notes,
      warnings,
      confined: false
    };
  }

  if (mode === "fuel_prep_room") {
    const mdot = input("mdot");
    const V = input("volume");
    const ach = input("ach");
    const TK = input("Trel") + 273.15;
    const rho = gasDensityNH3(TK);
    const airFlow = ach * V / 3600;
    const sourceVolFlow = mdot / Math.max(rho, 1e-9);
    const Css = sourceVolFlow / (airFlow + sourceVolFlow) * 1e6;
    const tau = 3600 / Math.max(ach, 0.1);
    const timeTo = (threshold: number) => threshold >= Css ? Infinity : -Math.log(1 - threshold / Css) * tau;

    notes.push(`Well-mixed room volume ${V.toFixed(0)} m3, ventilation ${ach.toFixed(0)} ACH`);
    warnings.push("Confined result assumes perfect mixing; local detector response can be faster or slower.");

    return {
      mode,
      label: scenario.label,
      Q: mdot,
      D0: 0.05,
      height: 1.5,
      rhoRelease: rho,
      TRelease: TK,
      duration: Infinity,
      notes,
      warnings,
      confined: true,
      confinedData: {
        Css,
        tau,
        tAEGL1: timeTo(THRESHOLDS.AEGL1),
        tAEGL2: timeTo(THRESHOLDS.AEGL2),
        tAEGL3: timeTo(THRESHOLDS.AEGL3),
        tIDLH: timeTo(THRESHOLDS.IDLH),
        tLFL: timeTo(THRESHOLDS.LFL),
        V,
        ach
      }
    };
  }

  const TK = input("Trel") + 273.15;
  const rho = gasDensityNH3(TK);
  notes.push(`Custom source Q ${input("Q").toFixed(2)} kg/s, diameter ${input("D0").toFixed(2)} m`);

  return {
    mode,
    label: scenario.label,
    Q: input("Q"),
    D0: input("D0"),
    height: input("h"),
    rhoRelease: rho,
    TRelease: TK,
    duration: input("duration"),
    notes,
    warnings,
    confined: false
  };
}

export function airDensity(TK: number): number {
  return (AIR.M / 1000) * 101325 / (AIR.R * TK);
}

export function gasDensityNH3(TK: number): number {
  return (NH3.M / 1000) * 101325 / (AIR.R * TK);
}

export function ppmFromKgM3(C: number, TK: number): number {
  const rhoA = airDensity(TK);
  const molesNH3 = C / (NH3.M / 1000);
  const molesAir = rhoA / (AIR.M / 1000);
  return molesNH3 / molesAir * 1e6;
}

export function sigmas(x: number, stability: StabilityClass): { sy: number; sz: number } {
  const c = STABILITY[stability];
  return {
    sy: c.ay * x / Math.sqrt(1 + c.by * x),
    sz: c.az * x / Math.sqrt(1 + c.bz * x)
  };
}

export function virtualSource(Q: number, u: number, rhoRelease: number, TK: number, D0: number): number {
  const rhoA = airDensity(TK);
  const dRho = Math.max(0, rhoRelease - rhoA);
  if (dRho <= 0 || u <= 0 || Q <= 0) return 0;
  const lb = Math.cbrt(9.81 * dRho / rhoA * Q / (rhoRelease * Math.pow(u, 3)));
  return Math.min(350, 8 * lb * Math.max(D0, 0.1));
}

export function curveFor(source: SourceResult, atmos: RunResult["atmos"]): CurveResult {
  const xv = virtualSource(source.Q, atmos.u, source.rhoRelease, atmos.TK, source.D0);
  const xs: number[] = [];
  const ppms: number[] = [];
  const maxX = 10000;

  for (let i = 0; i <= 300; i += 1) {
    const x = Math.pow(10, Math.log10(1) + (Math.log10(maxX) - Math.log10(1)) * i / 300);
    const xEff = x + xv;
    const s = sigmas(xEff, atmos.stability);
    const C = source.Q / (Math.PI * Math.max(0.1, atmos.u) * s.sy * s.sz) * Math.exp(-Math.pow(source.height, 2) / (2 * s.sz * s.sz));
    xs.push(x);
    ppms.push(ppmFromKgM3(C, atmos.TK));
  }

  return { xs, ppms, xv, maxX };
}

export function distanceTo(curve: CurveResult, threshold: number): DistanceResult | null {
  const max = Math.max(...curve.ppms);
  if (max < threshold) return null;

  for (let i = curve.xs.length - 2; i >= 0; i -= 1) {
    if (curve.ppms[i] >= threshold && curve.ppms[i + 1] < threshold) {
      const x1 = curve.xs[i];
      const x2 = curve.xs[i + 1];
      const c1 = curve.ppms[i];
      const c2 = curve.ppms[i + 1];
      const frac = (c1 - threshold) / (c1 - c2);
      return { distance: x1 + frac * (x2 - x1), beyond: false };
    }
  }

  return { distance: curve.maxX, beyond: true };
}

export function classify(run: Pick<RunResult, "source" | "distances">): SeverityClass {
  if (run.source.confined && run.source.confinedData) {
    const c = run.source.confinedData;
    if (c.tAEGL3 < 60 || c.tLFL < 120) return "Critical";
    if (c.tAEGL2 < 60 || c.Css > THRESHOLDS.IDLH) return "High";
    if (c.Css > THRESHOLDS.AEGL2) return "Moderate";
    return "Low";
  }

  const d2 = run.distances.AEGL2 ? run.distances.AEGL2.distance : 0;
  if (d2 > 1000 || (run.distances.AEGL3 && run.distances.AEGL3.distance > 250)) return "Critical";
  if (d2 > 400) return "High";
  if (d2 > 100) return "Moderate";
  return "Low";
}

export function thresholdRows(run: Pick<RunResult, "source" | "distances">): ThresholdRow[] {
  if (run.source.confined && run.source.confinedData) {
    const c = run.source.confinedData;
    return [
      { key: "AEGL1", name: "AEGL-1", ppm: THRESHOLDS.AEGL1, value: c.tAEGL1, kind: "time" },
      { key: "AEGL2", name: "AEGL-2", ppm: THRESHOLDS.AEGL2, value: c.tAEGL2, kind: "time" },
      { key: "IDLH", name: "IDLH", ppm: THRESHOLDS.IDLH, value: c.tIDLH, kind: "time" },
      { key: "AEGL3", name: "AEGL-3", ppm: THRESHOLDS.AEGL3, value: c.tAEGL3, kind: "time" },
      { key: "LFL", name: "LFL", ppm: THRESHOLDS.LFL, value: c.tLFL, kind: "time" }
    ];
  }

  return [
    { key: "AEGL1", name: "AEGL-1", ppm: THRESHOLDS.AEGL1, value: run.distances.AEGL1, kind: "distance" },
    { key: "AEGL2", name: "AEGL-2", ppm: THRESHOLDS.AEGL2, value: run.distances.AEGL2, kind: "distance" },
    { key: "IDLH", name: "IDLH", ppm: THRESHOLDS.IDLH, value: run.distances.IDLH, kind: "distance" },
    { key: "AEGL3", name: "AEGL-3", ppm: THRESHOLDS.AEGL3, value: run.distances.AEGL3, kind: "distance" },
    { key: "LFL", name: "LFL", ppm: THRESHOLDS.LFL, value: run.distances.LFL, kind: "distance" }
  ];
}

function auditItems(run: Pick<RunResult, "source" | "atmos" | "curve">, severity: SeverityClass): AuditItem[] {
  const items: AuditItem[] = [
    { tone: "hot", text: "FOR TRAINING ONLY - not for operational safety-zone setting, class approval, or regulatory submission." },
    { tone: "warn", text: `${run.source.label}; ${run.source.notes.join(" | ")}` }
  ];

  if (!run.source.confined && run.curve) {
    items.push({
      tone: "ok",
      text: `Atmosphere: ${run.atmos.u.toFixed(1)} m/s wind, stability ${run.atmos.stability} (${STABILITY[run.atmos.stability].label}), ambient ${(run.atmos.TK - 273.15).toFixed(0)} C.`
    });
    items.push({
      tone: "warn",
      text: `Dense-gas correction: virtual source displacement ${run.curve.xv.toFixed(1)} m. This is a screening approximation.`
    });
  } else if (run.source.confined && run.source.confinedData) {
    items.push({
      tone: "ok",
      text: `Confined model: steady-state ${run.source.confinedData.Css.toFixed(0)} ppm, time constant ${run.source.confinedData.tau.toFixed(1)} s.`
    });
  }

  if (run.atmos.humidity > 70) {
    items.push({ tone: "warn", text: "High humidity flag: ammonia aerosol/water interaction can alter ground-level concentration; not modelled here." });
  }

  run.source.warnings.forEach(text => items.push({ tone: "warn", text }));
  items.push({ tone: severity === "Low" ? "ok" : severity === "Moderate" ? "warn" : "hot", text: `Screening severity class: ${severity}.` });
  return items;
}

export function snapshotForCompare(run: RunResult): CompareSnapshot {
  const values = run.source.confined && run.source.confinedData
    ? {
        AEGL2: run.source.confinedData.tAEGL2,
        AEGL3: run.source.confinedData.tAEGL3,
        LFL: run.source.confinedData.tLFL,
        kind: "time" as const
      }
    : {
        AEGL2: run.distances.AEGL2 ? run.distances.AEGL2.distance : 0,
        AEGL3: run.distances.AEGL3 ? run.distances.AEGL3.distance : 0,
        LFL: run.distances.LFL ? run.distances.LFL.distance : 0,
        kind: "distance" as const
      };

  return {
    id: `${run.timestamp}-${run.scenario}`,
    label: `${run.source.label} - ${new Date(run.timestamp).toLocaleTimeString()}`,
    Q: run.source.Q,
    className: run.severity,
    values
  };
}

export function formatDistance(value: DistanceResult | null | undefined, digits = 0): string {
  if (!value || Number.isNaN(value.distance)) return "-";
  return `${value.beyond ? ">" : ""}${value.distance.toFixed(digits)} m`;
}

export function formatNumber(value: number, digits = 0, suffix = ""): string {
  if (!Number.isFinite(value)) return "n/a";
  return `${value.toFixed(digits)}${suffix}`;
}

export function formatTime(value: number): string {
  if (!Number.isFinite(value)) return "n/a";
  if (value < 1) return "<1 s";
  return `${value.toFixed(0)} s`;
}

export function distanceHalfWidth(distance: DistanceResult | null, run: RunResult): number | null {
  if (!distance || !run.curve) return null;
  return sigmas(distance.distance + run.curve.xv, run.atmos.stability).sy;
}

function numberFromSource(scenario: ScenarioSpec, source: SourceInputs, id: string): number {
  const raw = source[id];
  if (Number.isFinite(raw)) return raw;
  return scenario.fields.find(field => field.id === id)?.value ?? 0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
