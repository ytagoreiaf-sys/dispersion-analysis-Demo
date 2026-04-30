import type { JSX } from "react";
import { Layers3, Trash2 } from "lucide-react";
import { CompareSnapshot } from "../lib/model";
import { CompareChart } from "./Visuals";

interface ComparePanelProps {
  snapshots: CompareSnapshot[];
  onCapture: () => void;
  onClear: () => void;
}

export function ComparePanel({ snapshots, onCapture, onClear }: ComparePanelProps): JSX.Element {
  return (
    <div className="doc-wrap">
      <div className="compare-grid">
        <section className="panel-card compare-tools">
          <h2 className="panel-title">
            <span className="step-dot">A</span>
            <span className="panel-title-icon"><Layers3 size={17} /></span>
            Scenario Compare
          </h2>
          <div className="action-grid single-row">
            <button className="action-button primary" type="button" onClick={onCapture}>
              <Layers3 size={16} />
              <span>Capture</span>
            </button>
            <button className="action-button" type="button" onClick={onClear}>
              <Trash2 size={16} />
              <span>Clear</span>
            </button>
          </div>
          <div className="status-list">
            {!snapshots.length ? (
              <div className="status-item">
                <span className="status-light warn" />
                <span>No captured scenarios yet.</span>
              </div>
            ) : snapshots.map((snapshot, index) => (
              <div className="status-item" key={snapshot.id}>
                <span className={`status-light ${snapshot.className === "Low" ? "" : snapshot.className === "Moderate" ? "warn" : "hot"}`} />
                <span><strong>{index + 1}. {snapshot.className}</strong> - {snapshot.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="chart-card compare-board">
          <div className="chart-title-row">
            <h3>Comparison Board</h3>
            <span className="chart-tag">AEGL-2 / AEGL-3 / LFL</span>
          </div>
          <CompareChart snapshots={snapshots} />
          <div className="watermark">FOR TRAINING ONLY</div>
        </section>
      </div>
    </div>
  );
}
