import { useMemo, useRef, useState } from "react";
import type { JSX } from "react";
import { BookOpen, GitCompareArrows, Rocket, ShieldAlert, Ship, SlidersHorizontal } from "lucide-react";
import { ComparePanel } from "./components/Compare";
import { ControlPanel } from "./components/ControlPanel";
import { Dashboard } from "./components/Dashboard";
import { LimitsPanel, MethodPanel, RoadmapPanel } from "./components/Docs";
import {
  CaseState,
  CONFIGURATION_LABELS,
  DEFAULT_CASE,
  DEMO_CASE,
  SCENARIOS,
  ScenarioId,
  SURFACE_LABELS,
  calculateRun,
  scenarioDefaults,
  snapshotForCompare
} from "./lib/model";

type TabId = "simulator" | "compare" | "method" | "limits" | "roadmap";

const tabs: Array<{ id: TabId; label: string; icon: JSX.Element }> = [
  { id: "simulator", label: "Simulator", icon: <SlidersHorizontal size={16} /> },
  { id: "compare", label: "Compare", icon: <GitCompareArrows size={16} /> },
  // { id: "method", label: "Method", icon: <BookOpen size={16} /> },
  // { id: "limits", label: "Limits", icon: <ShieldAlert size={16} /> },
  // { id: "roadmap", label: "Roadmap", icon: <Rocket size={16} /> }
];

export function App(): JSX.Element {
  const [caseState, setCaseState] = useState<CaseState>(DEFAULT_CASE);
  const [activeTab, setActiveTab] = useState<TabId>("simulator");
  const [compareRuns, setCompareRuns] = useState<ReturnType<typeof snapshotForCompare>[]>([]);
  const [status, setStatus] = useState("Ready");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const run = useMemo(() => calculateRun(caseState), [caseState]);

  const captureCompare = () => {
    setCompareRuns(previous => [snapshotForCompare(run), ...previous].slice(0, 4));
    setStatus("Scenario captured");
  };

  const exportCase = () => {
    const blob = new Blob([JSON.stringify(caseState, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `AmDisCalc_case_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatus("Case exported");
  };

  const importCase = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const next = normalizeImportedCase(parsed);
      if (!next) {
        setStatus("Import failed");
        return;
      }
      setCaseState(next);
      setStatus("Case imported");
    } catch {
      setStatus("Import failed");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">
          <Ship size={28} />
        </div>
        <div className="brand-copy">
          {/* <p className="product-kicker">Marine ammonia dispersion studio</p> */}
          <h1>Dispersion-Analysis-Tool</h1>
          {/* <div className="status-row">
            <span>React demo build</span>
            <span>Training only</span>
            <span>{status}</span>
          </div> */}
        </div>
      </header>

      <section className="app-frame">
        <nav className="nav-tabs" aria-label="Main navigation">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={activeTab === tab.id ? "tab-button active" : "tab-button"}
              type="button"
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>

        <main>
          {activeTab === "simulator" ? (
            <section className="studio-grid">
              <ControlPanel
                caseState={caseState}
                onChange={setCaseState}
                onRun={() => setStatus(`Analysis refreshed at ${new Date().toLocaleTimeString()}`)}
                onLoadDemo={() => {
                  setCaseState(cloneCase(DEMO_CASE));
                  setStatus("Demo case loaded");
                }}
                onExport={exportCase}
                onImport={() => fileInputRef.current?.click()}
                onPrint={() => window.print()}
                onCapture={captureCompare}
              />
              <Dashboard run={run} />
            </section>
          ) : null}

          {activeTab === "compare" ? (
            <ComparePanel snapshots={compareRuns} onCapture={captureCompare} onClear={() => {
              setCompareRuns([]);
              setStatus("Comparison cleared");
            }} />
          ) : null}

          {/* {activeTab === "method" ? <MethodPanel /> : null}
          {activeTab === "limits" ? <LimitsPanel /> : null}
          {activeTab === "roadmap" ? <RoadmapPanel /> : null} */}
        </main>
      </section>

      <input
        ref={fileInputRef}
        className="file-input"
        type="file"
        accept="application/json"
        onChange={event => {
          const file = event.target.files?.[0];
          if (file) void importCase(file);
        }}
      />
    </div>
  );
}

function normalizeImportedCase(input: unknown): CaseState | null {
  if (!input || typeof input !== "object") return null;
  const data = input as Record<string, unknown>;

  if (isScenario(data.scenario) && data.project && data.layout && data.atmos) {
    return {
      project: { ...DEFAULT_CASE.project, ...(data.project as Partial<CaseState["project"]>) },
      scenario: data.scenario,
      source: { ...scenarioDefaults(data.scenario), ...(data.source as Record<string, number> | undefined) },
      layout: { ...DEFAULT_CASE.layout, ...(data.layout as Partial<CaseState["layout"]>) },
      atmos: { ...DEFAULT_CASE.atmos, ...(data.atmos as Partial<CaseState["atmos"]>) }
    };
  }

  if (isScenario(data.scenario) && data.controls && typeof data.controls === "object") {
    const controls = data.controls as Record<string, string>;
    const source = typeof data.src === "object" && data.src ? data.src as Record<string, number> : {};
    return {
      project: {
        projectName: controls.projectName ?? DEFAULT_CASE.project.projectName,
        locationName: controls.locationName ?? DEFAULT_CASE.project.locationName,
        runDescription: controls.runDescription ?? DEFAULT_CASE.project.runDescription
      },
      scenario: data.scenario,
      source: { ...scenarioDefaults(data.scenario), ...source },
      layout: {
        shipLength: toNumber(controls.shipLength, DEFAULT_CASE.layout.shipLength),
        shipBeam: toNumber(controls.shipBeam, DEFAULT_CASE.layout.shipBeam),
        deckHeight: toNumber(controls.deckHeight, DEFAULT_CASE.layout.deckHeight),
        manifoldFromBow: toNumber(controls.manifoldFromBow, DEFAULT_CASE.layout.manifoldFromBow),
        vesselGap: toNumber(controls.vesselGap, DEFAULT_CASE.layout.vesselGap),
        configuration: isConfiguration(controls.configuration) ? controls.configuration : DEFAULT_CASE.layout.configuration
      },
      atmos: {
        wind: toNumber(controls.wind, DEFAULT_CASE.atmos.wind),
        windDir: toNumber(controls.windDir, DEFAULT_CASE.atmos.windDir),
        sectorWidth: toNumber(controls.sectorWidth, DEFAULT_CASE.atmos.sectorWidth),
        stability: isStability(controls.stability) ? controls.stability : DEFAULT_CASE.atmos.stability,
        ambientTemp: toNumber(controls.ambientTemp, DEFAULT_CASE.atmos.ambientTemp),
        humidity: toNumber(controls.humidity, DEFAULT_CASE.atmos.humidity),
        surface: isSurface(controls.surface) ? controls.surface : DEFAULT_CASE.atmos.surface
      }
    };
  }

  return null;
}

function isScenario(value: unknown): value is ScenarioId {
  return typeof value === "string" && value in SCENARIOS;
}

function isConfiguration(value: unknown): value is CaseState["layout"]["configuration"] {
  return typeof value === "string" && value in CONFIGURATION_LABELS;
}

function isStability(value: unknown): value is CaseState["atmos"]["stability"] {
  return value === "A" || value === "B" || value === "C" || value === "D" || value === "E" || value === "F";
}

function isSurface(value: unknown): value is CaseState["atmos"]["surface"] {
  return typeof value === "string" && value in SURFACE_LABELS;
}

function cloneCase(value: CaseState): CaseState {
  return {
    project: { ...value.project },
    scenario: value.scenario,
    source: { ...value.source },
    layout: { ...value.layout },
    atmos: { ...value.atmos }
  };
}

function toNumber(value: string | undefined, fallback: number): number {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? parsed : fallback;
}
