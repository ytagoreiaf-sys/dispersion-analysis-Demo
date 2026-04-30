import type { JSX } from "react";
import {
  CompareSnapshot,
  DistanceResult,
  RunResult,
  THRESHOLD_META,
  THRESHOLDS,
  formatDistance,
  formatTime
} from "../lib/model";

interface RunVisualProps {
  run: RunResult;
}

interface CompareChartProps {
  snapshots: CompareSnapshot[];
}

interface ShipPlanProps {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  hull: string;
  accent: string;
  compact?: boolean;
}

interface ZoneShape {
  key: keyof typeof THRESHOLD_META;
  label: string;
  distance: number;
  color: string;
  alpha: number;
  dashed?: boolean;
}

const PLAN_W = 920;
const PLAN_H = 560;
const CURVE_W = 760;
const CURVE_H = 430;

export function PlanView({ run }: RunVisualProps): JSX.Element {
  if (run.source.confined) return <ConfinedPlan run={run} />;

  const shipW = 315;
  const shipH = 84;
  const shipX = 260;
  const shipY = 238;
  const manifoldRatio = clamp(run.layout.manifoldFromBow / Math.max(run.layout.shipLength, 1), 0.05, 0.95);
  const originX = shipX + shipW - shipW * manifoldRatio;
  const originY = shipY + shipH / 2;
  const zones = plumeZones(run);
  const valid = zones.map(zone => zone.distance).filter(Number.isFinite);
  const dMax = Math.max(60, ...valid) * 1.18;
  const scale = 310 / dMax;
  const downwindBearing = (run.atmos.windDir + 180) % 360;
  const plumeAngle = downwindBearing - 90;

  return (
    <svg className="chart-svg sea-chart" viewBox={`0 0 ${PLAN_W} ${PLAN_H}`} role="img" aria-label="Animated plan view">
      <defs>
        <linearGradient id="sea-plan" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#dff5f4" />
          <stop offset="100%" stopColor="#b9e0e2" />
        </linearGradient>
        <linearGradient id="hull-main" x1="0" x2="1">
          <stop offset="0%" stopColor="#1d2d3a" />
          <stop offset="100%" stopColor="#3c596b" />
        </linearGradient>
        <linearGradient id="hull-service" x1="0" x2="1">
          <stop offset="0%" stopColor="#546b79" />
          <stop offset="100%" stopColor="#7f97a4" />
        </linearGradient>
        <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#10212a" floodOpacity="0.18" />
        </filter>
      </defs>
      <rect width={PLAN_W} height={PLAN_H} fill="url(#sea-plan)" />
      <SeaTexture />
      <HarborGrid />

      <g transform={`rotate(${plumeAngle} ${originX} ${originY})`}>
        {zones.sort((a, b) => b.distance - a.distance).map((zone, index) => {
          const rx = Math.max(22, zone.distance * scale);
          const ry = Math.min(132, Math.max(16, rx * 0.32));
          return (
            <ellipse
              key={zone.key}
              className={index < 3 ? "plume-pulse" : undefined}
              cx={originX + rx / 2}
              cy={originY}
              rx={rx / 2}
              ry={ry}
              fill={zone.color}
              fillOpacity={zone.alpha}
              stroke={zone.color}
              strokeWidth="2"
              strokeDasharray={zone.dashed ? "8 7" : undefined}
            />
          );
        })}
        {[0, 1, 2, 3, 4].map(index => (
          <circle
            key={index}
            className={`flow-dot d${index + 1}`}
            cx={originX + 12 + index * 14}
            cy={originY - 8 + (index % 2) * 16}
            r="4"
            fill={index % 2 ? "#c44433" : "#df7a3a"}
          />
        ))}
      </g>

      {!zones.length ? (
        <g>
          <rect x="328" y="70" width="310" height="58" rx="8" fill="rgba(255,255,255,0.88)" stroke="#c8d9dc" />
          <text x="483" y="97" textAnchor="middle" className="svg-title">No listed threshold reached</text>
          <text x="483" y="116" textAnchor="middle" className="svg-muted">Current screening inputs and 10 km domain</text>
        </g>
      ) : null}

      <ShipPlan x={shipX} y={shipY} w={shipW} h={shipH} label="Gas-fuelled ship" hull="url(#hull-main)" accent="#7fd6d4" />
      {run.layout.configuration === "parallel" || run.layout.configuration === "bow_to_stern" ? (
        <>
          <ShipPlan
            x={run.layout.configuration === "bow_to_stern" ? shipX + 50 : shipX + 32}
            y={shipY + shipH + 92}
            w={255}
            h={62}
            label="Bunker vessel"
            hull="url(#hull-service)"
            accent="#f0b84a"
            compact
          />
          <path
            d={`M ${originX} ${originY + 45} C ${originX - 12} ${originY + 72}, ${originX + 8} ${originY + 96}, ${originX + 4} ${originY + 120}`}
            fill="none"
            stroke="#c44433"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      ) : null}

      {run.layout.configuration === "truck_to_ship" || run.layout.configuration === "terminal_to_ship" ? (
        <QuayScene originX={originX} originY={originY} terminal={run.layout.configuration === "terminal_to_ship"} />
      ) : null}

      <g>
        <circle cx={originX} cy={originY} r="10" fill="#c44433" stroke="#fff" strokeWidth="4" />
        <circle className="release-radar" cx={originX} cy={originY} r="22" fill="none" stroke="#c44433" strokeWidth="2" />
        <text x={originX + 18} y={originY - 18} className="svg-hot">Release</text>
      </g>

      <WindRose x={64} y={64} bearing={run.atmos.windDir} speed={run.atmos.u} />
      <ScaleBar x={50} y={PLAN_H - 54} scale={scale} dMax={dMax} />
      <Legend x={PLAN_W - 218} y={30} zones={zones} />
      <text x="28" y={PLAN_H - 20} className="svg-caption">{run.project.projectName} | {run.source.label}</text>
    </svg>
  );
}

export function ElevationView({ run }: RunVisualProps): JSX.Element {
  if (run.source.confined) return <ConfinedElevation run={run} />;

  const waterY = 394;
  const shipX = 60;
  const shipY = 300;
  const shipW = 420;
  const shipH = 82;
  const scaleY = 6.2;
  const releaseX = shipX + 266;
  const releaseY = waterY - Math.max(10, Math.min(250, run.source.height * scaleY));

  return (
    <svg className="chart-svg elevation-scene" viewBox="0 0 560 560" role="img" aria-label="Elevation and release geometry">
      <defs>
        <linearGradient id="sky-elevation" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#f9fcfb" />
          <stop offset="100%" stopColor="#e8f4f2" />
        </linearGradient>
        <linearGradient id="water-elevation" x1="0" x2="1">
          <stop offset="0%" stopColor="#c2e6e9" />
          <stop offset="100%" stopColor="#8fc7cf" />
        </linearGradient>
        <linearGradient id="side-hull" x1="0" x2="1">
          <stop offset="0%" stopColor="#253746" />
          <stop offset="64%" stopColor="#5f7684" />
          <stop offset="100%" stopColor="#263742" />
        </linearGradient>
      </defs>
      <rect width="560" height="560" fill="url(#sky-elevation)" />
      <rect x="0" y={waterY} width="560" height="166" fill="url(#water-elevation)" />
      {[0, 1, 2, 3, 4].map(i => (
        <path
          key={i}
          d={`M ${-70 + i * 140} ${waterY + 42 + (i % 2) * 12} C ${34 + i * 140} ${waterY + 6}, ${112 + i * 140} ${waterY + 70}, ${240 + i * 140} ${waterY + 28}`}
          fill="none"
          stroke="rgba(15,143,138,0.28)"
          strokeWidth="3"
        />
      ))}
      <path
        d={`M ${shipX} ${shipY + 8} L ${shipX + shipW - 30} ${shipY + 8} L ${shipX + shipW} ${shipY + 46} L ${shipX + shipW - 50} ${shipY + shipH} L ${shipX + 52} ${shipY + shipH} Q ${shipX + 10} ${shipY + shipH - 5} ${shipX} ${shipY + 42} Z`}
        fill="url(#side-hull)"
        stroke="#10212a"
        strokeWidth="2"
      />
      <rect x={shipX + 72} y={shipY - 48} width="150" height="55" rx="4" fill="#e6eef0" stroke="#516878" />
      <rect x={shipX + 95} y={shipY - 86} width="72" height="38" rx="3" fill="#9fb3bf" stroke="#516878" />
      <rect x={shipX + 174} y={shipY - 78} width="18" height="70" rx="3" fill="#536a78" />
      {[0, 1, 2, 3].map(i => (
        <rect key={i} x={shipX + 92 + i * 27} y={shipY - 32} width="15" height="12" rx="2" fill="#6fb9c0" />
      ))}
      {[0, 1, 2, 3, 4].map(i => (
        <rect key={i} x={shipX + 245 + i * 30} y={shipY + 32} width="20" height="24" rx="2" fill="#879daa" opacity="0.72" />
      ))}
      <line x1={shipX + 15} y1={waterY} x2={shipX + shipW + 18} y2={waterY} stroke="#41b8bd" strokeWidth="4" />
      <line x1={releaseX} y1={releaseY} x2={releaseX} y2={waterY} stroke="#c44433" strokeWidth="2" strokeDasharray="5 6" />
      <circle cx={releaseX} cy={releaseY} r="8" fill="#c44433" stroke="#fff" strokeWidth="3" />
      {[1, 2, 3].map(i => (
        <path
          key={i}
          className="plume-pulse"
          d={`M ${releaseX} ${releaseY} C ${releaseX + 38 * i} ${releaseY - 42 * i}, ${releaseX + 94 * i} ${releaseY + 16 * i}, ${releaseX + 128 * i} ${releaseY - 8 * i}`}
          fill="none"
          stroke={i === 1 ? "#c44433" : i === 2 ? "#df7a3a" : "#f2b84b"}
          strokeWidth={18 - i * 3}
          strokeLinecap="round"
          opacity="0.2"
        />
      ))}
      <text x="24" y="34" className="svg-title">Release height: {run.source.height.toFixed(1)} m</text>
      <text x="24" y="57" className="svg-muted">Virtual source displacement: {run.curve?.xv.toFixed(1) ?? "0.0"} m</text>
      <text x="24" y="80" className="svg-muted">Main deck: {run.layout.deckHeight.toFixed(1)} m above water</text>
    </svg>
  );
}

export function CurveChart({ run }: RunVisualProps): JSX.Element {
  if (run.source.confined && run.source.confinedData) return <ConfinedCurve run={run} />;

  const W = CURVE_W;
  const H = CURVE_H;
  const L = 70;
  const R = 24;
  const T = 28;
  const B = 54;
  const xMin = 1;
  const xMax = 10000;
  const yMin = 1;
  const yMax = 1e6;
  const xp = (x: number) => L + (W - L - R) * (Math.log10(x) - Math.log10(xMin)) / (Math.log10(xMax) - Math.log10(xMin));
  const yp = (y: number) => T + (H - T - B) * (1 - (Math.log10(Math.max(y, yMin)) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin)));
  const path = run.curve?.xs.reduce((draw, x, i) => {
    const y = run.curve?.ppms[i] ?? 0;
    if (y < yMin) return draw;
    return `${draw ? `${draw} L ` : "M "}${xp(x).toFixed(1)} ${yp(y).toFixed(1)}`;
  }, "") ?? "";

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Centreline concentration chart">
      <rect width={W} height={H} fill="#fbfefe" />
      <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="#ffffff" stroke="#c8d9dc" />
      {[1, 10, 100, 1000, 10000].map(x => (
        <g key={x}>
          <line x1={xp(x)} y1={T} x2={xp(x)} y2={H - B} stroke="#edf3f4" />
          <text x={xp(x)} y={H - 30} textAnchor="middle" className="svg-axis">{x >= 1000 ? `${x / 1000} km` : `${x} m`}</text>
        </g>
      ))}
      {[1, 10, 100, 1000, 10000, 100000, 1000000].map(y => (
        <g key={y}>
          <line x1={L} y1={yp(y)} x2={W - R} y2={yp(y)} stroke="#edf3f4" />
          <text x={L - 8} y={yp(y) + 4} textAnchor="end" className="svg-axis">{y >= 1000 ? `${y / 1000}k` : y}</text>
        </g>
      ))}
      {(["AEGL1", "AEGL2", "IDLH", "AEGL3", "LFL"] as const).map(key => (
        <g key={key}>
          <line x1={L} y1={yp(THRESHOLDS[key])} x2={W - R} y2={yp(THRESHOLDS[key])} stroke={THRESHOLD_META[key].color} strokeWidth="1.5" strokeDasharray="6 5" />
          <text x={W - R - 6} y={yp(THRESHOLDS[key]) - 4} textAnchor="end" fill={THRESHOLD_META[key].color} className="svg-threshold">
            {THRESHOLD_META[key].name} {THRESHOLDS[key].toLocaleString("en-US")} ppm
          </text>
        </g>
      ))}
      <path d={path} fill="none" stroke="#172632" strokeWidth="3.5" strokeLinecap="round" />
      <text x={L + (W - L - R) / 2} y={H - 8} textAnchor="middle" className="svg-label">Downwind distance (log scale)</text>
      <text x="18" y={T + (H - T - B) / 2} textAnchor="middle" className="svg-label" transform={`rotate(-90 18 ${T + (H - T - B) / 2})`}>NH3 concentration (ppm)</text>
    </svg>
  );
}

export function SectorChart({ run }: RunVisualProps): JSX.Element {
  if (run.source.confined && run.source.confinedData) return <AlarmBars run={run} />;

  const W = CURVE_W;
  const H = CURVE_H;
  const cx = W / 2;
  const cy = H / 2 + 12;
  const d2 = run.distances.AEGL2?.distance ?? null;
  const maxR = 158;
  const scale = d2 && d2 > 0 ? maxR / d2 : 1;
  const downwindBearing = (run.atmos.windDir + 180) % 360;
  const start = downwindBearing - run.atmos.sectorWidth;
  const end = downwindBearing + run.atmos.sectorWidth;
  const mid = (start + end) / 2 - 90;

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Wind sector envelope">
      <rect width={W} height={H} fill="#fbfefe" />
      {[0.25, 0.5, 0.75, 1].map(f => (
        <g key={f}>
          <circle cx={cx} cy={cy} r={maxR * f} fill="none" stroke="#d9e8ea" strokeDasharray="4 5" />
          <text x={cx + 8} y={cy - maxR * f + 13} className="svg-axis">{d2 ? `${(d2 * f).toFixed(0)} m` : "n/a"}</text>
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => i * 45).map(angle => {
        const rad = (angle - 90) * Math.PI / 180;
        return <line key={angle} x1={cx} y1={cy} x2={cx + Math.cos(rad) * maxR} y2={cy + Math.sin(rad) * maxR} stroke="#edf3f4" />;
      })}
      {d2 ? <path d={sectorPath(cx, cy, Math.max(20, d2 * scale), start - 90, end - 90)} fill="#df7a3a" fillOpacity="0.28" stroke="#df7a3a" strokeWidth="2" /> : null}
      <line x1={cx} y1={cy} x2={cx + Math.cos(mid * Math.PI / 180) * maxR} y2={cy + Math.sin(mid * Math.PI / 180) * maxR} stroke="#172632" strokeWidth="4" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="9" fill="#c44433" stroke="#fff" strokeWidth="3" />
      <text x={cx} y="32" textAnchor="middle" className="svg-title">AEGL-2 sector envelope: {formatDistance(run.distances.AEGL2)}</text>
      <text x={cx} y="54" textAnchor="middle" className="svg-muted">Downwind bearing {downwindBearing.toFixed(0)} deg with +/- {run.atmos.sectorWidth.toFixed(0)} deg uncertainty</text>
    </svg>
  );
}

export function CompareChart({ snapshots }: CompareChartProps): JSX.Element {
  const W = 900;
  const H = 560;
  const metrics = ["AEGL2", "AEGL3", "LFL"] as const;
  const labels = { AEGL2: "AEGL-2", AEGL3: "AEGL-3", LFL: "LFL" };
  const colors = { AEGL2: "#df7a3a", AEGL3: "#c44433", LFL: "#0f8f8a" };
  const max = Math.max(1, ...snapshots.flatMap(snapshot => metrics.map(metric => Number.isFinite(snapshot.values[metric]) ? snapshot.values[metric] : 0)));
  const left = 170;
  const top = 88;
  const chartW = 640;

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Scenario comparison board">
      <rect width={W} height={H} fill="#fbfefe" />
      <text x={W / 2} y="38" textAnchor="middle" className="svg-title-large">Scenario comparison</text>
      {!snapshots.length ? (
        <text x={W / 2} y={H / 2} textAnchor="middle" className="svg-muted-large">Capture simulator runs to compare.</text>
      ) : null}
      {snapshots.map((snapshot, index) => {
        const y0 = top + index * 104;
        return (
          <g key={snapshot.id}>
            <text x="28" y={y0 + 34} className="svg-title">Run {index + 1}</text>
            <text x="28" y={y0 + 56} className="svg-muted">{snapshot.className}</text>
            {metrics.map((metric, metricIndex) => {
              const y = y0 + metricIndex * 28;
              const value = Number.isFinite(snapshot.values[metric]) ? snapshot.values[metric] : 0;
              const width = Math.max(2, chartW * value / max);
              return (
                <g key={metric}>
                  <text x={left - 12} y={y + 16} textAnchor="end" className="svg-axis-bold">{labels[metric]}</text>
                  <rect x={left} y={y} width={chartW} height="18" rx="5" fill="#edf5f5" stroke="#c8d9dc" />
                  <rect x={left} y={y} width={width} height="18" rx="5" fill={colors[metric]} fillOpacity="0.84" />
                  <text x={left + Math.min(chartW - 70, Math.max(42, width + 8))} y={y + 14} className="svg-axis-bold">
                    {Number.isFinite(value) ? value.toFixed(0) : "n/a"} {snapshot.values.kind === "time" ? "s" : "m"}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function ConfinedPlan({ run }: RunVisualProps): JSX.Element {
  const c = run.source.confinedData;
  const intensity = c ? Math.min(0.72, 0.12 + Math.log10(Math.max(c.Css, 1)) / 8) : 0.18;

  return (
    <svg className="chart-svg" viewBox={`0 0 ${PLAN_W} ${PLAN_H}`} role="img" aria-label="Confined room plan">
      <rect width={PLAN_W} height={PLAN_H} fill="#edf6f5" />
      <HarborGrid />
      <rect x="150" y="92" width="620" height="330" rx="8" fill="#f7fbfb" stroke="#172632" strokeWidth="3" />
      <rect x="150" y="92" width="620" height="330" rx="8" fill="#c44433" fillOpacity={intensity} />
      <rect x="190" y="128" width="180" height="258" rx="6" fill="rgba(255,255,255,0.5)" stroke="#c8d9dc" />
      <rect x="420" y="128" width="300" height="258" rx="6" fill="rgba(255,255,255,0.32)" stroke="#c8d9dc" />
      <text x="460" y="68" textAnchor="middle" className="svg-title-large">Fuel preparation room concentration build-up</text>
      <polygon points="108,238 150,218 150,258" fill="#0f8f8a" />
      <polygon points="812,238 770,218 770,258" fill="#c44433" />
      <text x="102" y="284" textAnchor="end" className="svg-good">Air in</text>
      <text x="818" y="284" className="svg-hot">Vent out</text>
      <circle className="release-radar" cx="460" cy="296" r="36" fill="none" stroke="#c44433" strokeWidth="2" />
      <circle cx="460" cy="296" r="18" fill="#c44433" stroke="#fff" strokeWidth="4" />
      <text x="460" y="334" textAnchor="middle" className="svg-hot">NH3 leak</text>
      <rect x="184" y="442" width="552" height="76" rx="8" fill="#fff" stroke="#c8d9dc" />
      {c ? [
        `Steady-state: ${c.Css > 10000 ? `${(c.Css / 10000).toFixed(2)}% v/v` : `${c.Css.toFixed(0)} ppm`}`,
        `AEGL-2 reached: ${formatTime(c.tAEGL2)}`,
        `AEGL-3 reached: ${formatTime(c.tAEGL3)}`,
        `LFL reached: ${formatTime(c.tLFL)}`
      ].map((line, index) => (
        <text key={line} x={208 + (index % 2) * 276} y={470 + Math.floor(index / 2) * 28} className="svg-axis-bold">{line}</text>
      )) : null}
    </svg>
  );
}

function ConfinedElevation({ run }: RunVisualProps): JSX.Element {
  const c = run.source.confinedData;
  return (
    <svg className="chart-svg" viewBox="0 0 560 560" role="img" aria-label="Confined space elevation">
      <rect width="560" height="560" fill="#f7fbfb" />
      <rect x="0" y="388" width="560" height="172" fill="#c2e6e9" />
      <rect x="72" y="168" width="416" height="188" rx="8" fill="#f7fbfb" stroke="#172632" strokeWidth="3" />
      <rect x="72" y="168" width="416" height="188" rx="8" fill="#c44433" fillOpacity="0.2" />
      <rect x="100" y="200" width="120" height="124" rx="5" fill="#ffffff" fillOpacity="0.62" stroke="#c8d9dc" />
      <rect x="252" y="200" width="205" height="124" rx="5" fill="#ffffff" fillOpacity="0.38" stroke="#c8d9dc" />
      <text x="280" y="136" textAnchor="middle" className="svg-title-large">Confined-space model</text>
      <circle className="release-radar" cx="280" cy="270" r="34" fill="none" stroke="#c44433" strokeWidth="2" />
      <circle cx="280" cy="270" r="15" fill="#c44433" stroke="#fff" strokeWidth="4" />
      <text x="280" y="422" textAnchor="middle" className="svg-axis-bold">Ventilation: {c?.ach.toFixed(0) ?? "-"} ACH</text>
      <text x="280" y="448" textAnchor="middle" className="svg-muted">Time constant: {c?.tau.toFixed(1) ?? "-"} s</text>
    </svg>
  );
}

function ConfinedCurve({ run }: RunVisualProps): JSX.Element {
  const c = run.source.confinedData;
  const W = CURVE_W;
  const H = CURVE_H;
  const L = 70;
  const R = 24;
  const T = 28;
  const B = 54;
  const xmax = Math.min(900, (c?.tau ?? 60) * 5);
  const ymax = Math.max(1000, (c?.Css ?? 1000) * 1.25);
  const xp = (x: number) => L + (W - L - R) * x / xmax;
  const yp = (y: number) => T + (H - T - B) * (1 - Math.log10(Math.max(1, y)) / Math.log10(ymax));
  const path = Array.from({ length: 241 }, (_, i) => {
    const t = xmax * i / 240;
    const ppm = (c?.Css ?? 0) * (1 - Math.exp(-t / (c?.tau ?? 1)));
    return `${i === 0 ? "M" : "L"} ${xp(t).toFixed(1)} ${yp(ppm).toFixed(1)}`;
  }).join(" ");

  return (
    <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Confined concentration chart">
      <rect width={W} height={H} fill="#fbfefe" />
      <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="#fff" stroke="#c8d9dc" />
      {Array.from({ length: 6 }, (_, i) => xmax * i / 5).map(t => (
        <g key={t}>
          <line x1={xp(t)} y1={T} x2={xp(t)} y2={H - B} stroke="#edf3f4" />
          <text x={xp(t)} y={H - 30} textAnchor="middle" className="svg-axis">{t.toFixed(0)} s</text>
        </g>
      ))}
      {[10, 100, 1000, 10000, 100000, 1000000].filter(y => y <= ymax).map(y => (
        <g key={y}>
          <line x1={L} y1={yp(y)} x2={W - R} y2={yp(y)} stroke="#edf3f4" />
          <text x={L - 8} y={yp(y) + 4} textAnchor="end" className="svg-axis">{y >= 1000 ? `${y / 1000}k` : y}</text>
        </g>
      ))}
      {(["AEGL2", "IDLH", "AEGL3", "LFL"] as const).filter(key => THRESHOLDS[key] <= ymax).map(key => (
        <g key={key}>
          <line x1={L} y1={yp(THRESHOLDS[key])} x2={W - R} y2={yp(THRESHOLDS[key])} stroke={THRESHOLD_META[key].color} strokeWidth="1.5" strokeDasharray="6 5" />
          <text x={W - R - 6} y={yp(THRESHOLDS[key]) - 4} textAnchor="end" fill={THRESHOLD_META[key].color} className="svg-threshold">{THRESHOLD_META[key].name}</text>
        </g>
      ))}
      <path d={path} fill="none" stroke="#172632" strokeWidth="3.5" strokeLinecap="round" />
      <text x={L + (W - L - R) / 2} y={H - 8} textAnchor="middle" className="svg-label">Time after leak start</text>
    </svg>
  );
}

function AlarmBars({ run }: RunVisualProps): JSX.Element {
  const c = run.source.confinedData;
  const rows = [
    ["25 ppm local indication", 25, "#318f65"],
    ["110 ppm alarm", 110, "#f2b84b"],
    ["220 ppm shutdown logic", 220, "#df7a3a"],
    ["300 ppm IDLH", 300, "#6b6fb9"],
    ["1100 ppm AEGL-3", 1100, "#c44433"]
  ] as const;
  const timeTo = (threshold: number) => c && threshold < c.Css ? -Math.log(1 - threshold / c.Css) * c.tau : Infinity;
  const finite = rows.map(row => timeTo(row[1])).filter(Number.isFinite);
  const maxT = Math.max(60, ...finite) * 1.2;

  return (
    <svg className="chart-svg" viewBox={`0 0 ${CURVE_W} ${CURVE_H}`} role="img" aria-label="Alarm threshold timing">
      <rect width={CURVE_W} height={CURVE_H} fill="#fbfefe" />
      <text x={CURVE_W / 2} y="34" textAnchor="middle" className="svg-title">Alarm and shutdown threshold timing</text>
      {rows.map((row, index) => {
        const y = 80 + index * 58;
        const t = timeTo(row[1]);
        const width = Number.isFinite(t) ? (CURVE_W - 280) * t / maxT : 0;
        return (
          <g key={row[0]}>
            <text x="44" y={y + 18} className="svg-axis-bold">{row[0]}</text>
            <rect x="240" y={y} width={CURVE_W - 300} height="24" rx="5" fill="#edf5f5" stroke="#c8d9dc" />
            <rect x="240" y={y} width={Math.max(0, width)} height="24" rx="5" fill={row[2]} fillOpacity="0.78" />
            <text x={CURVE_W - 42} y={y + 17} textAnchor="end" className="svg-axis-bold">{Number.isFinite(t) ? `${t.toFixed(1)} s` : "not reached"}</text>
          </g>
        );
      })}
    </svg>
  );
}

function ShipPlan({ x, y, w, h, label, hull, accent, compact = false }: ShipPlanProps): JSX.Element {
  const bow = x + w;
  const deckY = y + h * 0.18;
  const hatchCount = compact ? 3 : 5;
  const hatchW = compact ? 28 : 34;

  return (
    <g filter="url(#soft-shadow)">
      <path
        d={`M ${x} ${y + 12} Q ${x + 5} ${y} ${x + 30} ${y} L ${bow - 44} ${y} L ${bow} ${y + h / 2} L ${bow - 44} ${y + h} L ${x + 30} ${y + h} Q ${x + 5} ${y + h} ${x} ${y + h - 12} Z`}
        fill={hull}
        stroke="#ffffff"
        strokeWidth="2.5"
      />
      <path d={`M ${x + 24} ${deckY} L ${bow - 58} ${deckY} L ${bow - 20} ${y + h / 2} L ${bow - 58} ${y + h - h * 0.18} L ${x + 24} ${y + h - h * 0.18}`} fill="none" stroke="rgba(255,255,255,0.26)" strokeWidth="2" />
      <rect x={x + 32} y={y + 16} width={compact ? 48 : 62} height={h - 32} rx="5" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.24)" />
      {Array.from({ length: hatchCount }, (_, i) => (
        <rect key={i} x={x + 112 + i * (hatchW + 8)} y={y + h * 0.28} width={hatchW} height={h * 0.44} rx="3" fill="rgba(255,255,255,0.18)" />
      ))}
      <circle cx={x + w * 0.52} cy={y + h / 2} r="5" fill={accent} stroke="#fff" strokeWidth="2" />
      <line x1={x + w * 0.52} y1={y + h * 0.22} x2={x + w * 0.52} y2={y + h * 0.78} stroke={accent} strokeWidth="2" strokeLinecap="round" />
      <text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" className="ship-label">{label}</text>
    </g>
  );
}

function QuayScene({ originX, originY, terminal }: { originX: number; originY: number; terminal: boolean }): JSX.Element {
  return (
    <g>
      <rect x="34" y={originY + 104} width="852" height="94" rx="4" fill="#d9d4c7" stroke="#b6ad9c" />
      <path d={`M ${originX + 4} ${originY + 46} C ${originX + 20} ${originY + 76}, ${originX + 40} ${originY + 105}, ${originX + 62} ${originY + 132}`} fill="none" stroke="#c44433" strokeWidth="5" strokeLinecap="round" />
      {terminal ? (
        <>
          <rect x={originX + 70} y={originY + 114} width="112" height="42" rx="5" fill="#879daa" stroke="#5a6f7d" />
          <path d={`M ${originX + 82} ${originY + 114} L ${originX + 120} ${originY + 70} L ${originX + 164} ${originY + 114}`} fill="none" stroke="#536a78" strokeWidth="8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x={originX + 64} y={originY + 124} width="88" height="32" rx="5" fill="#607586" />
          <rect x={originX + 146} y={originY + 132} width="42" height="24" rx="4" fill="#879daa" />
          <circle cx={originX + 84} cy={originY + 162} r="8" fill="#243746" />
          <circle cx={originX + 160} cy={originY + 162} r="8" fill="#243746" />
        </>
      )}
    </g>
  );
}

function SeaTexture(): JSX.Element {
  return (
    <g opacity="0.65">
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={`M ${-120 + i * 140} ${432 + (i % 2) * 14} C ${16 + i * 140} 394, ${118 + i * 140} 470, ${272 + i * 140} 424`}
          fill="none"
          stroke="rgba(15,143,138,0.2)"
          strokeWidth="3"
        />
      ))}
    </g>
  );
}

function HarborGrid(): JSX.Element {
  return (
    <g opacity="0.42">
      {Array.from({ length: 12 }, (_, i) => <line key={`v-${i}`} x1={40 + i * 74} y1="30" x2={40 + i * 74} y2="520" stroke="#ffffff" strokeWidth="1" />)}
      {Array.from({ length: 7 }, (_, i) => <line key={`h-${i}`} x1="30" y1={50 + i * 70} x2="890" y2={50 + i * 70} stroke="#ffffff" strokeWidth="1" />)}
    </g>
  );
}

function WindRose({ x, y, bearing, speed }: { x: number; y: number; bearing: number; speed: number }): JSX.Element {
  const arrowAngle = bearing - 90;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r="34" fill="#ffffff" stroke="#c8d9dc" />
      <circle r="23" fill="none" stroke="#edf3f4" />
      <line x1="-19" y1="0" x2="22" y2="0" stroke="#0f8f8a" strokeWidth="4" strokeLinecap="round" transform={`rotate(${arrowAngle})`} />
      <polygon points="28,0 17,-8 17,8" fill="#0f8f8a" transform={`rotate(${arrowAngle})`} />
      <text x="48" y="-4" className="svg-axis-bold">Wind {speed.toFixed(1)} m/s</text>
      <text x="48" y="14" className="svg-muted">from {bearing.toFixed(0)} deg</text>
    </g>
  );
}

function ScaleBar({ x, y, scale, dMax }: { x: number; y: number; scale: number; dMax: number }): JSX.Element {
  const width = dMax * scale;
  return (
    <g>
      <line x1={x} y1={y} x2={x + width} y2={y} stroke="#455d6b" strokeWidth="1.5" />
      {Array.from({ length: 6 }, (_, i) => {
        const d = dMax * i / 5;
        const tx = x + d * scale;
        return (
          <g key={i}>
            <line x1={tx} y1={y - 6} x2={tx} y2={y + 6} stroke="#455d6b" strokeWidth="1.5" />
            <text x={tx} y={y + 23} textAnchor="middle" className="svg-axis">{d.toFixed(0)} m</text>
          </g>
        );
      })}
    </g>
  );
}

function Legend({ x, y, zones }: { x: number; y: number; zones: ZoneShape[] }): JSX.Element {
  return (
    <g>
      <rect x={x - 12} y={y - 12} width="198" height={Math.max(44, zones.length * 24 + 18)} rx="8" fill="rgba(255,255,255,0.92)" stroke="#c8d9dc" />
      {zones.map((zone, index) => (
        <g key={zone.key}>
          <rect x={x} y={y + index * 24} width="16" height="12" rx="2" fill={zone.color} fillOpacity="0.45" stroke={zone.color} strokeDasharray={zone.dashed ? "4 3" : undefined} />
          <text x={x + 24} y={y + 10 + index * 24} className="svg-axis-bold">{zone.label}: {zone.distance.toFixed(0)} m</text>
        </g>
      ))}
    </g>
  );
}

function plumeZones(run: RunResult): ZoneShape[] {
  const makeZone = (key: keyof typeof THRESHOLD_META, distance: DistanceResult | null, alpha: number, dashed = false): ZoneShape | null => {
    if (!distance || !Number.isFinite(distance.distance) || distance.distance <= 0) return null;
    return {
      key,
      label: THRESHOLD_META[key].name,
      distance: distance.distance,
      color: THRESHOLD_META[key].color,
      alpha,
      dashed
    };
  };

  return [
    makeZone("AEGL1", run.distances.AEGL1, 0.14),
    makeZone("AEGL2", run.distances.AEGL2, 0.2),
    makeZone("IDLH", run.distances.IDLH, 0.14, true),
    makeZone("AEGL3", run.distances.AEGL3, 0.23),
    makeZone("LFL", run.distances.LFL, 0.08, true)
  ].filter((zone): zone is ZoneShape => Boolean(zone));
}

function sectorPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const start = polar(cx, cy, r, endDeg);
  const end = polar(cx, cy, r, startDeg);
  const large = Math.abs(endDeg - startDeg) <= 180 ? 0 : 1;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${large} 0 ${end.x} ${end.y} Z`;
}

function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = deg * Math.PI / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
