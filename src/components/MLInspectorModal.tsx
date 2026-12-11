import React, { useState } from 'react';
import { X, Download, RefreshCw } from 'lucide-react';
import {
  CARTNode,
  DataSample,
  GameFeatures,
  MLPredictionResult,
  ModelMetrics,
} from '../ml/types';
import { datasetToCSV } from '../ml/datasetGenerator';
import { CARTClassifier } from '../ml/cart';
import { LDAClassifier } from '../ml/lda';

interface MLInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartModel: CARTClassifier;
  ldaModel: LDAClassifier;
  dataset: DataSample[];
  currentFeatures: GameFeatures;
  currentMLResult: MLPredictionResult | null;
  cartMetrics: ModelMetrics;
  ldaMetrics: ModelMetrics;
}

type TabType = 'LIVE_TELEMETRY' | 'CART_TREE' | 'LDA_PROJECTION' | 'EVALUATION' | 'DATASET';

export const MLInspectorModal: React.FC<MLInspectorModalProps> = ({
  isOpen,
  onClose,
  cartModel,
  ldaModel,
  dataset,
  currentFeatures,
  currentMLResult,
  cartMetrics,
  ldaMetrics,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('LIVE_TELEMETRY');
  const [datasetFilter, setDatasetFilter] = useState<string>('ALL');

  if (!isOpen) return null;

  const handleDownloadCSV = () => {
    const csvContent = datasetToCSV(dataset);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'game_states.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              Machine Learning Engine Telemetry & Inspector
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live mathematical inference pipeline: Real-time CART Decision Tree + Linear Discriminant Analysis
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800 bg-slate-950/40 overflow-x-auto">
          {[
            { id: 'LIVE_TELEMETRY', label: 'Live Inference & State' },
            { id: 'CART_TREE', label: 'CART Decision Tree' },
            { id: 'LDA_PROJECTION', label: 'LDA 2D Projection' },
            { id: 'EVALUATION', label: 'Model Evaluation & Matrices' },
            { id: 'DATASET', label: 'Dataset (1,200 Samples)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`px-4 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-cyan-400 border-t-2 border-cyan-400 border-x border-slate-800'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900">
          {activeTab === 'LIVE_TELEMETRY' && (
            <LiveTelemetryTab
              features={currentFeatures}
              mlResult={currentMLResult}
            />
          )}

          {activeTab === 'CART_TREE' && (
            <CARTTreeTab
              root={cartModel.root}
              activePath={currentMLResult?.cartPath || []}
              activeEvent={currentMLResult?.cartEvent || 'SAFE'}
            />
          )}

          {activeTab === 'LDA_PROJECTION' && (
            <LDAProjectionTab
              ldaModel={ldaModel}
              dataset={dataset}
              currentCoordinates={currentMLResult?.ldaCoordinates || [0, 0]}
              currentZone={currentMLResult?.ldaZone || 'SAFE_ZONE'}
            />
          )}

          {activeTab === 'EVALUATION' && (
            <EvaluationTab
              cartMetrics={cartMetrics}
              ldaMetrics={ldaMetrics}
            />
          )}

          {activeTab === 'DATASET' && (
            <DatasetTab
              dataset={dataset}
              filter={datasetFilter}
              onFilterChange={setDatasetFilter}
              onDownload={handleDownloadCSV}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// 1. Live Telemetry View
const LiveTelemetryTab: React.FC<{
  features: GameFeatures;
  mlResult: MLPredictionResult | null;
}> = ({ features, mlResult }) => {
  return (
    <div className="space-y-6">
      {/* Real-time Fused Output Card */}
      <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 shadow-md">
        <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-3">
          Game Controller Decision Synthesis (CART Event &times; LDA Zone)
        </h3>
        {mlResult ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400">CART Classification</span>
              <div
                className={`text-xl font-bold font-mono mt-1 ${
                  mlResult.cartEvent === 'ENEMY'
                    ? 'text-rose-400'
                    : mlResult.cartEvent === 'TRAP'
                    ? 'text-amber-400'
                    : mlResult.cartEvent === 'TREASURE'
                    ? 'text-emerald-400'
                    : 'text-cyan-400'
                }`}
              >
                {mlResult.cartEvent}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Confidence:{' '}
                {Math.round(
                  (mlResult.cartProbabilities[mlResult.cartEvent] || 1) * 100
                )}
                %
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400">LDA Zone Discriminant</span>
              <div
                className={`text-xl font-bold font-mono mt-1 ${
                  mlResult.ldaZone === 'DANGER_ZONE'
                    ? 'text-rose-400'
                    : mlResult.ldaZone === 'TREASURE_ZONE'
                    ? 'text-emerald-400'
                    : 'text-cyan-400'
                }`}
              >
                {mlResult.ldaZone}
              </div>
              <p className="text-xs text-slate-500 mt-2 font-mono">
                LD Coord: [{mlResult.ldaCoordinates[0]}, {mlResult.ldaCoordinates[1]}]
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-400">Synthesized Game State</span>
              <div className="text-base font-bold text-white mt-1">
                {mlResult.controllerAction.title}
              </div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {mlResult.controllerAction.description}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-slate-500 text-sm">Evaluating initial state...</div>
        )}
      </div>

      {/* Feature Vector Breakdown */}
      <div>
        <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-3">
          Real-Time Feature Vector Input (14 Dimensional State Vector)
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'health', val: features.health, max: 100, unit: 'HP' },
            { label: 'enemy_distance', val: features.enemy_distance, max: 25, unit: 'tiles' },
            { label: 'trap_distance', val: features.trap_distance, max: 20, unit: 'tiles' },
            { label: 'treasure_distance', val: features.treasure_distance, max: 30, unit: 'tiles' },
            { label: 'exit_distance', val: features.exit_distance, max: 32, unit: 'tiles' },
            { label: 'nearby_enemies', val: features.nearby_enemies, max: 4, unit: 'count' },
            { label: 'nearby_traps', val: features.nearby_traps, max: 4, unit: 'count' },
            { label: 'nearby_obstacles', val: features.nearby_obstacles, max: 8, unit: 'count' },
            { label: 'keys_collected', val: features.keys, max: 3, unit: 'keys' },
            { label: 'clues_collected', val: features.clues, max: 4, unit: 'clues' },
            { label: 'has_key', val: features.has_key, max: 1, unit: 'binary' },
            { label: 'door_locked', val: features.door_locked, max: 1, unit: 'binary' },
            { label: 'zone_type', val: features.zone_type, max: 2, unit: 'cat' },
            { label: 'player_moving', val: features.player_moving, max: 1, unit: 'binary' },
          ].map((item, idx) => {
            const pct = Math.min(100, (item.val / item.max) * 100);
            return (
              <div
                key={idx}
                className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-slate-400">{item.label}</span>
                  <span className="font-mono font-semibold text-slate-200 tabular-nums">
                    {item.val} <span className="text-[10px] text-slate-500">{item.unit}</span>
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-cyan-500 h-full rounded-full transition-all duration-200"
                    style={{ width: `${Math.max(2, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 2. CART Tree Visualizer
const CARTTreeTab: React.FC<{
  root: CARTNode | null;
  activePath: number[];
  activeEvent: string;
}> = ({ root, activePath, activeEvent }) => {
  if (!root) {
    return <div className="text-slate-400 text-sm">Tree is not yet trained.</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Binary Decision Tree Architecture (Gini Impurity Splitting)
          </h3>
          <p className="text-xs text-slate-400">
            Real-time traversal highlighted in cyan. Active classification outcome: <span className="font-mono font-bold text-cyan-300">{activeEvent}</span>
          </p>
        </div>
      </div>

      <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto min-h-[420px]">
        <TreeNodeItem node={root} activePath={activePath} depth={0} />
      </div>
    </div>
  );
};

const TreeNodeItem: React.FC<{
  node: CARTNode;
  activePath: number[];
  depth: number;
}> = ({ node, activePath, depth }) => {
  const isActive = activePath.includes(node.id);

  return (
    <div className="my-1.5 text-xs font-mono">
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${
          isActive
            ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
            : 'bg-slate-900 border-slate-800 text-slate-400'
        }`}
      >
        <span className="text-[10px] text-slate-500">#{node.id}</span>
        {node.isLeaf ? (
          <span className="font-bold text-emerald-400">
            LEAF &rarr; [{node.prediction}] (gini: {node.gini}, n={node.samplesCount})
          </span>
        ) : (
          <span>
            <strong className="text-amber-300">{node.featureName}</strong> &le;{' '}
            <strong className="text-white">{node.threshold}</strong> (gini: {node.gini}, n={node.samplesCount})
          </span>
        )}
      </div>

      {!node.isLeaf && (
        <div className="pl-6 border-l border-slate-800 mt-1 space-y-1">
          {node.left && (
            <div>
              <span className="text-[10px] text-emerald-500 mr-1.5">&larr; TRUE:</span>
              <TreeNodeItem node={node.left} activePath={activePath} depth={depth + 1} />
            </div>
          )}
          {node.right && (
            <div>
              <span className="text-[10px] text-rose-500 mr-1.5">&rarr; FALSE:</span>
              <TreeNodeItem node={node.right} activePath={activePath} depth={depth + 1} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// 3. LDA 2D Projection Tab
const LDAProjectionTab: React.FC<{
  ldaModel: LDAClassifier;
  dataset: DataSample[];
  currentCoordinates: [number, number];
  currentZone: string;
}> = ({ ldaModel, dataset, currentCoordinates, currentZone }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !ldaModel.model) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Compute projection for a subset of 300 points
    const sampled = dataset.slice(0, 300);
    const projectedPoints: { x: number; y: number; label: string }[] = [];

    let minX = -5, maxX = 5, minY = -5, maxY = 5;

    for (const s of sampled) {
      const pred = ldaModel.predict(s.features);
      const [ld1, ld2] = pred.coordinates;
      projectedPoints.push({ x: ld1, y: ld2, label: s.lda_label });
      if (ld1 < minX) minX = ld1;
      if (ld1 > maxX) maxX = ld1;
      if (ld2 < minY) minY = ld2;
      if (ld2 > maxY) maxY = ld2;
    }

    // Include current player coord in bounds
    minX = Math.min(minX, currentCoordinates[0] - 1);
    maxX = Math.max(maxX, currentCoordinates[0] + 1);
    minY = Math.min(minY, currentCoordinates[1] - 1);
    maxY = Math.max(maxY, currentCoordinates[1] + 1);

    const pad = 40;
    const toScreenX = (val: number) => pad + ((val - minX) / (maxX - minX)) * (width - pad * 2);
    const toScreenY = (val: number) => height - pad - ((val - minY) / (maxY - minY)) * (height - pad * 2);

    // Draw Grid & Axes
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;

    const zeroX = toScreenX(0);
    const zeroY = toScreenY(0);

    ctx.beginPath();
    ctx.moveTo(pad, zeroY);
    ctx.lineTo(width - pad, zeroY);
    ctx.moveTo(zeroX, pad);
    ctx.lineTo(zeroX, height - pad);
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.fillText('Linear Discriminant 1 (LD1)', width / 2 - 60, height - 12);
    ctx.fillText('LD2', 12, height / 2);

    // Draw training scatter points
    for (const pt of projectedPoints) {
      const px = toScreenX(pt.x);
      const py = toScreenY(pt.y);

      ctx.fillStyle =
        pt.label === 'DANGER_ZONE'
          ? 'rgba(239, 68, 68, 0.55)'
          : pt.label === 'TREASURE_ZONE'
          ? 'rgba(16, 185, 129, 0.55)'
          : 'rgba(56, 189, 248, 0.45)';

      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Live Player Current Coordinate
    const playerPX = toScreenX(currentCoordinates[0]);
    const playerPY = toScreenY(currentCoordinates[1]);

    // Crosshair & pulsing beacon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(playerPX, playerPY, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(playerPX, playerPY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Player text tag
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('PLAYER (YOU)', playerPX + 12, playerPY - 4);
  }, [ldaModel, dataset, currentCoordinates]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Linear Discriminant Analysis 2D Latent Projection Space
          </h3>
          <p className="text-xs text-slate-400">
            Maximizes between-class scatter matrix relative to within-class scatter matrix: argmax |W^T S_B W| / |W^T S_W W|
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
            <span className="text-slate-300">SAFE_ZONE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-slate-300">DANGER_ZONE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-300">TREASURE_ZONE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <span className="text-white font-bold">PLAYER</span>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex justify-center">
        <canvas
          ref={canvasRef}
          width={760}
          height={380}
          className="rounded-lg shadow-inner max-w-full"
        />
      </div>

      <div className="text-xs text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between items-center font-mono">
        <span>Current Coordinates: [{currentCoordinates[0]}, {currentCoordinates[1]}]</span>
        <span>Predicted Discriminant: <strong className="text-cyan-300">{currentZone}</strong></span>
      </div>
    </div>
  );
};

// 4. Model Evaluation Tab
const EvaluationTab: React.FC<{
  cartMetrics: ModelMetrics;
  ldaMetrics: ModelMetrics;
}> = ({ cartMetrics, ldaMetrics }) => {
  return (
    <div className="space-y-8">
      {/* CART Metrics */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              1. CART (Decision Tree) Evaluation Report
            </h3>
            <p className="text-xs text-slate-400">
              Evaluated on independent holdout split of game states.
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Overall Accuracy: </span>
            <span className="text-base font-bold text-emerald-400 font-mono">
              {(cartMetrics.accuracy * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Per-Class Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Class</th>
                <th className="py-2.5 px-3">Precision</th>
                <th className="py-2.5 px-3">Recall</th>
                <th className="py-2.5 px-3">F1-Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
              {cartMetrics.confusionMatrix.labels.map((lbl) => (
                <tr key={lbl}>
                  <td className="py-2 px-3 font-semibold text-white">{lbl}</td>
                  <td className="py-2 px-3 text-slate-300 tabular-nums">
                    {(cartMetrics.precision[lbl] * 100).toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 text-slate-300 tabular-nums">
                    {(cartMetrics.recall[lbl] * 100).toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 text-emerald-400 tabular-nums">
                    {(cartMetrics.f1Score[lbl] * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Confusion Matrix */}
        <div>
          <h4 className="text-xs font-mono uppercase text-slate-400 mb-2">
            CART Confusion Matrix (Rows = Actual, Columns = Predicted)
          </h4>
          <div className="overflow-x-auto p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px]">
            <div className="grid grid-cols-7 gap-1 text-center font-semibold text-slate-400 pb-1 border-b border-slate-800">
              <span>Actual \ Pred</span>
              {cartMetrics.confusionMatrix.labels.map((l) => (
                <span key={l} className="truncate" title={l}>{l.slice(0, 4)}</span>
              ))}
            </div>
            {cartMetrics.confusionMatrix.labels.map((rowLbl, rIdx) => (
              <div key={rowLbl} className="grid grid-cols-7 gap-1 py-1 text-center items-center">
                <span className="text-left font-semibold text-slate-300 truncate" title={rowLbl}>
                  {rowLbl.slice(0, 5)}
                </span>
                {cartMetrics.confusionMatrix.matrix[rIdx].map((val, cIdx) => (
                  <span
                    key={cIdx}
                    className={`py-1 rounded ${
                      rIdx === cIdx
                        ? 'bg-emerald-950/80 text-emerald-300 font-bold'
                        : val > 0
                        ? 'bg-rose-950/40 text-rose-300'
                        : 'text-slate-600'
                    }`}
                  >
                    {val}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LDA Metrics */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              2. LDA (Linear Discriminant Analysis) Evaluation Report
            </h3>
            <p className="text-xs text-slate-400">
              Evaluated on independent holdout split for Zone classification.
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Overall Accuracy: </span>
            <span className="text-base font-bold text-emerald-400 font-mono">
              {(ldaMetrics.accuracy * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Per-Class Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Class</th>
                <th className="py-2.5 px-3">Precision</th>
                <th className="py-2.5 px-3">Recall</th>
                <th className="py-2.5 px-3">F1-Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
              {ldaMetrics.confusionMatrix.labels.map((lbl) => (
                <tr key={lbl}>
                  <td className="py-2 px-3 font-semibold text-white">{lbl}</td>
                  <td className="py-2 px-3 text-slate-300 tabular-nums">
                    {(ldaMetrics.precision[lbl] * 100).toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 text-slate-300 tabular-nums">
                    {(ldaMetrics.recall[lbl] * 100).toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 text-emerald-400 tabular-nums">
                    {(ldaMetrics.f1Score[lbl] * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Confusion Matrix */}
        <div>
          <h4 className="text-xs font-mono uppercase text-slate-400 mb-2">
            LDA Confusion Matrix (Rows = Actual, Columns = Predicted)
          </h4>
          <div className="overflow-x-auto p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px]">
            <div className="grid grid-cols-4 gap-1 text-center font-semibold text-slate-400 pb-1 border-b border-slate-800">
              <span>Actual \ Pred</span>
              {ldaMetrics.confusionMatrix.labels.map((l) => (
                <span key={l} className="truncate">{l.replace('_ZONE', '')}</span>
              ))}
            </div>
            {ldaMetrics.confusionMatrix.labels.map((rowLbl, rIdx) => (
              <div key={rowLbl} className="grid grid-cols-4 gap-1 py-1 text-center items-center">
                <span className="text-left font-semibold text-slate-300 truncate">
                  {rowLbl.replace('_ZONE', '')}
                </span>
                {ldaMetrics.confusionMatrix.matrix[rIdx].map((val, cIdx) => (
                  <span
                    key={cIdx}
                    className={`py-1 rounded ${
                      rIdx === cIdx
                        ? 'bg-emerald-950/80 text-emerald-300 font-bold'
                        : val > 0
                        ? 'bg-rose-950/40 text-rose-300'
                        : 'text-slate-600'
                    }`}
                  >
                    {val}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. Dataset Tab
const DatasetTab: React.FC<{
  dataset: DataSample[];
  filter: string;
  onFilterChange: (f: string) => void;
  onDownload: () => void;
}> = ({ dataset, filter, onFilterChange, onDownload }) => {
  const filtered =
    filter === 'ALL'
      ? dataset
      : dataset.filter((s) => s.cart_label === filter || s.lda_label === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">
            MINDMAZE Synthetic Game-State Dataset ({dataset.length} Samples)
          </h3>
          <p className="text-xs text-slate-400">
            Exportable to CSV for Python scikit-learn / pandas training pipelines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 px-3 py-1.5 rounded-lg"
          >
            <option value="ALL">All Classes ({dataset.length})</option>
            <option value="SAFE">CART: SAFE</option>
            <option value="ENEMY">CART: ENEMY</option>
            <option value="TRAP">CART: TRAP</option>
            <option value="CLUE">CART: CLUE</option>
            <option value="TREASURE">CART: TREASURE</option>
            <option value="LOCKED_DOOR">CART: LOCKED_DOOR</option>
            <option value="SAFE_ZONE">LDA: SAFE_ZONE</option>
            <option value="DANGER_ZONE">LDA: DANGER_ZONE</option>
            <option value="TREASURE_ZONE">LDA: TREASURE_ZONE</option>
          </select>

          <button
            onClick={onDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download game_states.csv
          </button>
        </div>
      </div>

      {/* Dataset Table View */}
      <div className="border border-slate-800 rounded-xl overflow-x-auto max-h-[460px] bg-slate-950">
        <table className="w-full text-left text-[11px] font-mono">
          <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 sticky top-0">
            <tr>
              <th className="py-2 px-2.5">ID</th>
              <th className="py-2 px-2.5">HP</th>
              <th className="py-2 px-2.5">Enemy Dist</th>
              <th className="py-2 px-2.5">Trap Dist</th>
              <th className="py-2 px-2.5">Treasure Dist</th>
              <th className="py-2 px-2.5">Near Enemy</th>
              <th className="py-2 px-2.5">Near Trap</th>
              <th className="py-2 px-2.5">Keys</th>
              <th className="py-2 px-2.5">Door Locked</th>
              <th className="py-2 px-2.5 text-cyan-300">CART Label</th>
              <th className="py-2 px-2.5 text-emerald-300">LDA Label</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40 text-slate-300">
            {filtered.slice(0, 100).map((s) => (
              <tr key={s.id} className="hover:bg-slate-900/50">
                <td className="py-1.5 px-2.5 text-slate-500">#{s.id}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.health}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.enemy_distance}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.trap_distance}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.treasure_distance}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.nearby_enemies}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.nearby_traps}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.keys}</td>
                <td className="py-1.5 px-2.5 tabular-nums">{s.features.door_locked}</td>
                <td className="py-1.5 px-2.5 font-bold text-cyan-400">{s.cart_label}</td>
                <td className="py-1.5 px-2.5 font-bold text-emerald-400">{s.lda_label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-slate-500 text-right">
        Showing top {Math.min(100, filtered.length)} of {filtered.length} samples.
      </p>
    </div>
  );
};
