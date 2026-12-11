import {
  CARTEventClass,
  CARTNode,
  DataSample,
  FEATURE_NAMES,
  GameFeatures,
} from './types';

const ALL_CLASSES: CARTEventClass[] = [
  'SAFE',
  'ENEMY',
  'TRAP',
  'CLUE',
  'TREASURE',
  'LOCKED_DOOR',
];

function calculateGini(labels: CARTEventClass[]): number {
  if (labels.length === 0) return 0;
  const counts: Record<string, number> = {};
  for (const label of labels) {
    counts[label] = (counts[label] || 0) + 1;
  }
  let sumSquaredProb = 0;
  const n = labels.length;
  for (const key of Object.keys(counts)) {
    const p = counts[key] / n;
    sumSquaredProb += p * p;
  }
  return 1 - sumSquaredProb;
}

function getClassProbabilities(
  labels: CARTEventClass[]
): Record<CARTEventClass, number> {
  const probs: Record<CARTEventClass, number> = {
    SAFE: 0,
    ENEMY: 0,
    TRAP: 0,
    CLUE: 0,
    TREASURE: 0,
    LOCKED_DOOR: 0,
  };
  if (labels.length === 0) return probs;
  for (const label of labels) {
    probs[label] = (probs[label] || 0) + 1;
  }
  for (const c of ALL_CLASSES) {
    probs[c] = Math.round((probs[c] / labels.length) * 1000) / 1000;
  }
  return probs;
}

function getMajorityClass(labels: CARTEventClass[]): CARTEventClass {
  const counts: Record<string, number> = {};
  for (const label of labels) {
    counts[label] = (counts[label] || 0) + 1;
  }
  let bestClass: CARTEventClass = 'SAFE';
  let maxCount = -1;
  for (const c of ALL_CLASSES) {
    if ((counts[c] || 0) > maxCount) {
      maxCount = counts[c] || 0;
      bestClass = c;
    }
  }
  return bestClass;
}

let nodeIdCounter = 1;

export class CARTClassifier {
  root: CARTNode | null = null;
  maxDepth: number;
  minSamplesSplit: number;

  constructor(maxDepth: number = 5, minSamplesSplit: number = 8) {
    this.maxDepth = maxDepth;
    this.minSamplesSplit = minSamplesSplit;
  }

  fit(samples: DataSample[]): void {
    nodeIdCounter = 1;
    this.root = this.buildTree(samples, 0);
  }

  private buildTree(samples: DataSample[], depth: number): CARTNode {
    const labels = samples.map((s) => s.cart_label);
    const gini = calculateGini(labels);
    const majorityClass = getMajorityClass(labels);
    const classProbs = getClassProbabilities(labels);
    const id = nodeIdCounter++;

    // Stopping criteria: max depth reached, pure node, or too few samples
    if (
      depth >= this.maxDepth ||
      samples.length < this.minSamplesSplit ||
      gini <= 0.001
    ) {
      return {
        id,
        isLeaf: true,
        prediction: majorityClass,
        classProbabilities: classProbs,
        samplesCount: samples.length,
        gini: Math.round(gini * 1000) / 1000,
      };
    }

    let bestGini = Infinity;
    let bestFeature: keyof GameFeatures | null = null;
    let bestThreshold: number | null = null;
    let bestLeft: DataSample[] = [];
    let bestRight: DataSample[] = [];

    // Evaluate each feature
    for (const feat of FEATURE_NAMES) {
      const values = samples.map((s) => s.features[feat]);
      const uniqueVals = Array.from(new Set(values)).sort((a, b) => a - b);
      if (uniqueVals.length <= 1) continue;

      // Select candidate thresholds
      const candidateThresholds: number[] = [];
      const step = Math.max(1, Math.floor(uniqueVals.length / 10));
      for (let i = 0; i < uniqueVals.length - 1; i += step) {
        candidateThresholds.push((uniqueVals[i] + uniqueVals[i + 1]) / 2);
      }

      for (const threshold of candidateThresholds) {
        const left: DataSample[] = [];
        const right: DataSample[] = [];
        for (const s of samples) {
          if (s.features[feat] <= threshold) {
            left.push(s);
          } else {
            right.push(s);
          }
        }

        if (left.length === 0 || right.length === 0) continue;

        const leftGini = calculateGini(left.map((s) => s.cart_label));
        const rightGini = calculateGini(right.map((s) => s.cart_label));
        const splitGini =
          (left.length / samples.length) * leftGini +
          (right.length / samples.length) * rightGini;

        if (splitGini < bestGini) {
          bestGini = splitGini;
          bestFeature = feat;
          bestThreshold = threshold;
          bestLeft = left;
          bestRight = right;
        }
      }
    }

    // If no good split found, return leaf
    if (!bestFeature || bestThreshold === null || bestGini >= gini) {
      return {
        id,
        isLeaf: true,
        prediction: majorityClass,
        classProbabilities: classProbs,
        samplesCount: samples.length,
        gini: Math.round(gini * 1000) / 1000,
      };
    }

    const featureIndex = FEATURE_NAMES.indexOf(bestFeature);
    const leftChild = this.buildTree(bestLeft, depth + 1);
    const rightChild = this.buildTree(bestRight, depth + 1);

    return {
      id,
      featureIndex,
      featureName: bestFeature,
      threshold: Math.round(bestThreshold * 100) / 100,
      left: leftChild,
      right: rightChild,
      isLeaf: false,
      prediction: majorityClass,
      classProbabilities: classProbs,
      samplesCount: samples.length,
      gini: Math.round(gini * 1000) / 1000,
    };
  }

  predict(features: GameFeatures): {
    prediction: CARTEventClass;
    probabilities: Record<CARTEventClass, number>;
    activeNodeId: number;
    path: number[];
  } {
    if (!this.root) {
      return {
        prediction: 'SAFE',
        probabilities: getClassProbabilities([]),
        activeNodeId: 0,
        path: [],
      };
    }

    let current: CARTNode = this.root;
    const path: number[] = [current.id];

    while (!current.isLeaf) {
      if (!current.featureName || current.threshold === undefined) break;
      const featVal = features[current.featureName];
      if (featVal <= current.threshold) {
        if (current.left) {
          current = current.left;
          path.push(current.id);
        } else break;
      } else {
        if (current.right) {
          current = current.right;
          path.push(current.id);
        } else break;
      }
    }

    return {
      prediction: current.prediction || 'SAFE',
      probabilities: current.classProbabilities || getClassProbabilities([]),
      activeNodeId: current.id,
      path,
    };
  }
}
