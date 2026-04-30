import type { JSX } from "react";
import { AlertTriangle, Clock3, Gauge, RadioTower, ShieldAlert, Wind } from "lucide-react";
import {
  DistanceResult,
  RunResult,
  distanceHalfWidth,
  formatDistance,
  formatNumber,
  formatTime
} from "../lib/model";
import { CurveChart, ElevationView, PlanView, SectorChart } from "./Visuals";

interface DashboardProps {
  run: RunResult;
}

export function Dashboard({ run }: DashboardProps): JSX.Element {
  return (
    <section className="dashboard diag-watermark" aria-label="Simulation results">
      <KpiStrip run={run} />

      <div className="visual-grid">
        <ChartPanel title="Animated Plan View" tag={run.source.confined ? "confined space" : "release footprint"}>
          <PlanView run={run} />
        </ChartPanel>
        <ChartPanel title="Elevation And Release Geometry" tag="not to scale">
          <ElevationView run={run} />
        </ChartPanel>
      </div>

      <div className="lower-grid">
        <ChartPanel title="Centreline Concentration" tag={run.source.confined ? "room build-up" : "log scale"}>
          <CurveChart run={run} />
        </ChartPanel>
        <ChartPanel title="Wind-Sector Envelope" tag={run.source.confined ? "alarm build-up" : "AEGL-2 sweep"}>
          <SectorChart run={run} />
        </ChartPanel>
      </div>

      <div className="lower-grid">
        <ChartPanel title="Numerical Results" tag="threshold table">
          <ResultsTable run={run} />
        </ChartPanel>
        <ChartPanel title="Assumptions And Alarms" tag="audit trail">
          <AuditTrail run={run} />
        </ChartPanel>
      </div>
    </section>
  );
}

function KpiStrip({ run }: DashboardProps): JSX.Element {
  const confined = run.source.confined && run.source.confinedData;
  const kpis = [
    {
      label: "Airborne rate",
      value: run.source.Q.toFixed(confined ? 3 : 2),
      unit: "kg/s",
      icon: <Gauge size={18} />,
      tone: "cyan"
    },
    {
      label: confined ? "AEGL-2 time" : "AEGL-2 distance",
      value: confined ? formatTime(run.source.confinedData?.tAEGL2 ?? Infinity) : formatDistance(run.distances.AEGL2),
      unit: "160 ppm, 60 min",
      icon: <ShieldAlert size={18} />,
      tone: "hot"
    },
    {
      label: confined ? "AEGL-3 time" : "AEGL-3 distance",
      value: confined ? formatTime(run.source.confinedData?.tAEGL3 ?? Infinity) : formatDistance(run.distances.AEGL3),
      unit: "1100 ppm, 60 min",
      icon: <AlertTriangle size={18} />,
      tone: "hot"
    },
    {
      label: confined ? "IDLH time" : "IDLH distance",
      value: confined ? formatTime(run.source.confinedData?.tIDLH ?? Infinity) : formatDistance(run.distances.IDLH),
      unit: "300 ppm",
      icon: <Clock3 size={18} />,
      tone: "violet"
    },
    {
      label: confined ? "LFL time" : "LFL distance",
      value: confined ? formatTime(run.source.confinedData?.tLFL ?? Infinity) : formatDistance(run.distances.LFL),
      unit: "15% v/v",
      icon: <RadioTower size={18} />,
      tone: "amber"
    },
    {
      label: "Run class",
      value: run.severity,
      unit: "screening severity",
      icon: <Wind size={18} />,
      tone: severityTone(run.severity)
    }
  ];

  return (
    <div className="kpi-grid">
      {kpis.map(kpi => (
        <article className={`kpi ${kpi.tone}`} key={kpi.label}>
          <div className="kpi-icon">{kpi.icon}</div>
          <div className="kpi-copy">
            <div className="kpi-label">{kpi.label}</div>
            <div className="kpi-value">{kpi.value}</div>
            <div className="kpi-unit">{kpi.unit}</div>
          </div>
        </article>
      ))}
    </div>
  );
}

function ChartPanel({ title, tag, children }: { title: string; tag: string; children: JSX.Element }): JSX.Element {
  return (
    <section className="chart-card">
      <div className="chart-title-row">
        <h3>{title}</h3>
        <span className="chart-tag">{tag}</span>
      </div>
      {children}
      <div className="watermark">FOR TRAINING ONLY</div>
    </section>
  );
}

function ResultsTable({ run }: DashboardProps): JSX.Element {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Criterion</th>
            <th>ppm</th>
            <th className="num">{run.source.confined ? "Time" : "Distance"}</th>
            <th className="num">{run.source.confined ? "Space" : "Half-width"}</th>
            <th className="num">{run.source.confined ? "Basis" : "Arrival"}</th>
          </tr>
        </thead>
        <tbody>
          {run.rows.map(row => {
            if (row.kind === "time") {
              return (
                <tr key={row.key}>
                  <td><strong>{row.name}</strong></td>
                  <td>{row.ppm.toLocaleString("en-US")}</td>
                  <td className="num">{formatTime(row.value as number)}</td>
                  <td className="num">room</td>
                  <td className="num">build-up</td>
                </tr>
              );
            }

            const distance = row.value as DistanceResult | null;
            const half = distanceHalfWidth(distance, run);
            const arrival = distance ? distance.distance / run.atmos.u : null;
            return (
              <tr key={row.key}>
                <td><strong>{row.name}</strong></td>
                <td>{row.ppm.toLocaleString("en-US")}</td>
                <td className="num">{formatDistance(distance, 1)}</td>
                <td className="num">{half ? formatNumber(half, 1, " m") : "-"}</td>
                <td className="num">{arrival ? formatNumber(arrival, 1, " s") : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AuditTrail({ run }: DashboardProps): JSX.Element {
  return (
    <div className="status-list">
      {run.audit.map(item => (
        <div className="status-item" key={item.text}>
          <span className={`status-light ${item.tone === "ok" ? "" : item.tone}`} />
          <span>{item.text}</span>
        </div>
      ))}
      <div className="status-item">
        <span className="status-light" />
        <span>Layout: {run.layout.shipLength.toFixed(0)} m x {run.layout.shipBeam.toFixed(0)} m, manifold {run.layout.manifoldFromBow.toFixed(0)} m from bow.</span>
      </div>
      <div className="status-item">
        <span className="status-light warn" />
        <span>Release duration: {Number.isFinite(run.source.duration) ? `${run.source.duration.toFixed(0)} s` : "steady"}</span>
      </div>
    </div>
  );
}

function severityTone(severity: RunResult["severity"]): string {
  if (severity === "Critical" || severity === "High") return "hot";
  if (severity === "Moderate") return "amber";
  return "green";
}
