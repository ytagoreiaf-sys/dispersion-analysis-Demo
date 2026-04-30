import type { JSX } from "react";
import {
  Activity,
  Download,
  FileUp,
  Gauge,
  Layers3,
  Play,
  Printer,
  Radar,
  RotateCcw,
  Ship,
  Wind
} from "lucide-react";
import {
  AtmosphereState,
  CONFIGURATION_LABELS,
  CaseState,
  ConfigurationType,
  DEMO_CASE,
  ProjectState,
  SCENARIOS,
  SURFACE_LABELS,
  ScenarioId,
  StabilityClass,
  SurfaceType,
  WIND_DIRECTIONS,
  scenarioDefaults
} from "../lib/model";

interface ControlPanelProps {
  caseState: CaseState;
  onChange: (next: CaseState) => void;
  onRun: () => void;
  onLoadDemo: () => void;
  onExport: () => void;
  onImport: () => void;
  onPrint: () => void;
  onCapture: () => void;
}

export function ControlPanel({
  caseState,
  onChange,
  onRun,
  onLoadDemo,
  onExport,
  onImport,
  onPrint,
  onCapture
}: ControlPanelProps): JSX.Element {
  const scenario = SCENARIOS[caseState.scenario];

  const updateProject = (key: keyof ProjectState, value: string) => {
    onChange({ ...caseState, project: { ...caseState.project, [key]: value } });
  };

  const updateSource = (key: string, value: number) => {
    onChange({ ...caseState, source: { ...caseState.source, [key]: value } });
  };

  const updateLayout = (key: keyof CaseState["layout"], value: number | ConfigurationType) => {
    onChange({ ...caseState, layout: { ...caseState.layout, [key]: value } });
  };

  const updateAtmos = (key: keyof AtmosphereState, value: number | StabilityClass | SurfaceType) => {
    onChange({ ...caseState, atmos: { ...caseState.atmos, [key]: value } });
  };

  const updateScenario = (value: ScenarioId) => {
    onChange({ ...caseState, scenario: value, source: scenarioDefaults(value) });
  };

  return (
    <aside className="control-panel" aria-label="Simulator controls">
      <section className="panel-card">
        <PanelTitle icon={<Radar size={17} />} step="1" title="Project" />
        <TextField label="Project name" value={caseState.project.projectName} onChange={value => updateProject("projectName", value)} />
        <div className="field-grid two">
          <TextField label="Location" value={caseState.project.locationName} onChange={value => updateProject("locationName", value)} />
          {/* <TextField label="Prepared by" value={caseState.project.preparedBy} onChange={value => updateProject("preparedBy", value)} /> */}
        </div>
        <label className="field">
          <span>Run description</span>
          <textarea value={caseState.project.runDescription} onChange={event => updateProject("runDescription", event.target.value)} />
        </label>
      </section>

      <section className="panel-card">
        <PanelTitle icon={<Activity size={17} />} step="2" title="Scenario" />
        <label className="field">
          <span>Release preset</span>
          <select value={caseState.scenario} onChange={event => updateScenario(event.target.value as ScenarioId)}>
            {(Object.keys(SCENARIOS) as ScenarioId[]).map(key => (
              <option key={key} value={key}>{SCENARIOS[key].label}</option>
            ))}
          </select>
        </label>
        <p className="field-note">{scenario.hint}</p>
        <div className="dynamic-fields">
          {scenario.fields.map(field => (
            <NumberField
              key={field.id}
              label={field.unit ? `${field.label} (${field.unit})` : field.label}
              value={caseState.source[field.id] ?? field.value}
              min={field.min}
              max={field.max}
              step={field.step}
              onChange={value => updateSource(field.id, value)}
            />
          ))}
        </div>
      </section>

      <section className="panel-card">
        <PanelTitle icon={<Ship size={17} />} step="3" title="Vessel Layout" />
        <div className="field-grid three">
          <NumberField label="Gas-fuelled ship length (m)" value={caseState.layout.shipLength} min={40} max={450} step={5} onChange={value => updateLayout("shipLength", value)} />
          <NumberField label="Beam (m)" value={caseState.layout.shipBeam} min={8} max={75} step={1} onChange={value => updateLayout("shipBeam", value)} />
          <NumberField label="Main deck above water (m)" value={caseState.layout.deckHeight} min={2} max={40} step={0.5} onChange={value => updateLayout("deckHeight", value)} />
        </div>
        <div className="field-grid two">
          <NumberField label="Manifold to bow (m)" value={caseState.layout.manifoldFromBow} min={0} max={450} step={1} onChange={value => updateLayout("manifoldFromBow", value)} />
          <NumberField label="Distance between vessels (m)" value={caseState.layout.vesselGap} min={0} max={50} step={0.5} onChange={value => updateLayout("vesselGap", value)} />
        </div>
        <label className="field">
          <span>Configuration</span>
          <select value={caseState.layout.configuration} onChange={event => updateLayout("configuration", event.target.value as ConfigurationType)}>
            {(Object.keys(CONFIGURATION_LABELS) as ConfigurationType[]).map(key => (
              <option key={key} value={key}>{CONFIGURATION_LABELS[key]}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="panel-card">
        <PanelTitle icon={<Wind size={17} />} step="4" title="Meteorology" />
        <label className="field">
          <span>Wind speed (m/s)</span>
          <div className="range-row">
            <input type="range" min="0.5" max="20" step="0.1" value={caseState.atmos.wind} onChange={event => updateAtmos("wind", numberValue(event.target.value))} />
            <input type="number" min="0.5" max="20" step="0.1" value={caseState.atmos.wind} onChange={event => updateAtmos("wind", numberValue(event.target.value))} />
          </div>
        </label>
        <div className="field-grid two">
          <label className="field">
            <span>Wind from direction</span>
            <select value={caseState.atmos.windDir} onChange={event => updateAtmos("windDir", numberValue(event.target.value))}>
              {WIND_DIRECTIONS.map(direction => <option key={direction.value} value={direction.value}>{direction.label}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Uncertainty sector</span>
            <select value={caseState.atmos.sectorWidth} onChange={event => updateAtmos("sectorWidth", numberValue(event.target.value))}>
              {[15, 30, 45, 90].map(value => <option key={value} value={value}>+/- {value} deg</option>)}
            </select>
          </label>
        </div>
        <div className="field-grid two">
          <label className="field">
            <span>Stability class</span>
            <select value={caseState.atmos.stability} onChange={event => updateAtmos("stability", event.target.value as StabilityClass)}>
              <option value="A">A - very unstable</option>
              <option value="B">B - unstable</option>
              <option value="C">C - slightly unstable</option>
              <option value="D">D - neutral</option>
              <option value="E">E - slightly stable</option>
              <option value="F">F - stable night</option>
            </select>
          </label>
          <NumberField label="Ambient temperature (C)" value={caseState.atmos.ambientTemp} min={-20} max={50} step={1} onChange={value => updateAtmos("ambientTemp", value)} />
        </div>
        <div className="field-grid two">
          <NumberField label="Relative humidity (%)" value={caseState.atmos.humidity} min={0} max={100} step={5} onChange={value => updateAtmos("humidity", value)} />
          <label className="field">
            <span>Receiving surface</span>
            <select value={caseState.atmos.surface} onChange={event => updateAtmos("surface", event.target.value as SurfaceType)}>
              {(Object.keys(SURFACE_LABELS) as SurfaceType[]).map(key => <option key={key} value={key}>{SURFACE_LABELS[key]}</option>)}
            </select>
          </label>
        </div>

        <div className="action-grid">
          <ActionButton primary icon={<Play size={16} />} label="Run" onClick={onRun} />
          <ActionButton icon={<RotateCcw size={16} />} label="Demo" onClick={onLoadDemo} />
          <ActionButton icon={<Download size={16} />} label="Export" onClick={onExport} />
          <ActionButton icon={<FileUp size={16} />} label="Import" onClick={onImport} />
          <ActionButton icon={<Printer size={16} />} label="Print" onClick={onPrint} />
          <ActionButton icon={<Layers3 size={16} />} label="Compare" onClick={onCapture} />
        </div>
      </section>

      <section className="panel-card compact-card">
        <PanelTitle icon={<Gauge size={17} />} step="5" title="Demo Preset" />
        <button className="case-strip" type="button" onClick={onLoadDemo}>
          <span>{DEMO_CASE.project.projectName}</span>
          <strong>{DEMO_CASE.atmos.wind.toFixed(1)} m/s, stability {DEMO_CASE.atmos.stability}</strong>
        </button>
      </section>
    </aside>
  );
}

function PanelTitle({ icon, step, title }: { icon: JSX.Element; step: string; title: string }): JSX.Element {
  return (
    <h2 className="panel-title">
      <span className="step-dot">{step}</span>
      <span className="panel-title-icon">{icon}</span>
      {title}
    </h2>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }): JSX.Element {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="text" value={value} onChange={event => onChange(event.target.value)} />
    </label>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}): JSX.Element {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={event => onChange(numberValue(event.target.value))}
      />
    </label>
  );
}

function ActionButton({ icon, label, onClick, primary = false }: { icon: JSX.Element; label: string; onClick: () => void; primary?: boolean }): JSX.Element {
  return (
    <button className={primary ? "action-button primary" : "action-button"} type="button" onClick={onClick}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

function numberValue(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}
