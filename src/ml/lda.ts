import {
  DataSample,
  GameFeatures,
  LDAModel,
  LDAZoneClass,
} from './types';

export const LDA_CLASSES: LDAZoneClass[] = [
  'SAFE_ZONE',
  'DANGER_ZONE',
  'TREASURE_ZONE',
];

export const LDA_FEATURE_KEYS: (keyof GameFeatures)[] = [
  'enemy_distance',
  'trap_distance',
  'treasure_distance',
  'health',
  'nearby_enemies',
  'nearby_traps',
  'zone_type',
  'keys',
];

// Helper: Matrix vector multiplication
function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, idx) => sum + val * v[idx], 0));
}

// Helper: Dot product
function dot(a: number[], b: number[]): number {
  return a.reduce((sum, val, idx) => sum + val * b[idx], 0);
}

// Helper: Matrix inverse via Gauss-Jordan elimination with partial pivoting
function invertMatrix(M: number[][]): number[][] {
  const n = M.length;
  // Deep clone
  const A = M.map((row) => [...row]);
  const I: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );

  for (let i = 0; i < n; i++) {
    // Find pivot
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) {
        maxRow = k;
      }
    }
    // Swap rows
    [A[i], A[maxRow]] = [A[maxRow], A[i]];
    [I[i], I[maxRow]] = [I[maxRow], I[i]];

    const pivot = A[i][i];
    if (Math.abs(pivot) < 1e-9) {
      // Degenerate; return identity fallback
      return Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
      );
    }

    // Scale row
    for (let j = 0; j < n; j++) {
      A[i][j] /= pivot;
      I[i][j] /= pivot;
    }

    // Eliminate other rows
    for (let r = 0; r < n; r++) {
      if (r !== i) {
        const factor = A[r][i];
        for (let c = 0; c < n; c++) {
          A[r][c] -= factor * A[i][c];
          I[r][c] -= factor * I[i][c];
        }
      }
    }
  }

  return I;
}

/**
 * Multiclass Linear Discriminant Analysis (LDA) Implementation
 */
export class LDAClassifier {
  model: LDAModel | null = null;

  fit(samples: DataSample[]): LDAModel {
    const featureKeys = LDA_FEATURE_KEYS;
    const numFeatures = featureKeys.length;
    const numSamples = samples.length;

    // 1. Group samples by class
    const classSamples: Record<LDAZoneClass, number[][]> = {
      SAFE_ZONE: [],
      DANGER_ZONE: [],
      TREASURE_ZONE: [],
    };

    for (const s of samples) {
      const vec = featureKeys.map((k) => s.features[k]);
      classSamples[s.lda_label].push(vec);
    }

    // 2. Class means & priors
    const classMeans: Record<LDAZoneClass, number[]> = {
      SAFE_ZONE: new Array(numFeatures).fill(0),
      DANGER_ZONE: new Array(numFeatures).fill(0),
      TREASURE_ZONE: new Array(numFeatures).fill(0),
    };

    const priors: Record<LDAZoneClass, number> = {
      SAFE_ZONE: 0,
      DANGER_ZONE: 0,
      TREASURE_ZONE: 0,
    };

    const overallMean = new Array(numFeatures).fill(0);

    for (const c of LDA_CLASSES) {
      const items = classSamples[c];
      priors[c] = items.length / numSamples;
      if (items.length > 0) {
        for (let j = 0; j < numFeatures; j++) {
          const sum = items.reduce((acc, row) => acc + row[j], 0);
          classMeans[c][j] = sum / items.length;
          overallMean[j] += sum;
        }
      }
    }

    for (let j = 0; j < numFeatures; j++) {
      overallMean[j] /= numSamples;
    }

    // 3. Within-class scatter matrix Sw
    const Sw: number[][] = Array.from({ length: numFeatures }, () =>
      new Array(numFeatures).fill(0)
    );

    for (const c of LDA_CLASSES) {
      const items = classSamples[c];
      const mu_c = classMeans[c];
      for (const row of items) {
        const diff = row.map((val, idx) => val - mu_c[idx]);
        for (let r = 0; r < numFeatures; r++) {
          for (let col = 0; col < numFeatures; col++) {
            Sw[r][col] += diff[r] * diff[col];
          }
        }
      }
    }

    // Pooled Covariance matrix: Sigma = Sw / (N - K)
    const dof = Math.max(1, numSamples - LDA_CLASSES.length);
    const Sigma: number[][] = Array.from({ length: numFeatures }, (_, r) =>
      Array.from({ length: numFeatures }, (_, c) => {
        let val = Sw[r][c] / dof;
        // Ridge regularization on diagonal for numerical conditioning
        if (r === c) val += 0.05;
        return val;
      })
    );

    const invSigma = invertMatrix(Sigma);

    // 4. Calculate Fisher Linear Discriminant coefficients for each class:
    // w_c = invSigma * mu_c
    // b_c = -0.5 * mu_c^T * invSigma * mu_c + ln(prior_c)
    const discriminantCoefficients: Record<
      LDAZoneClass,
      { weights: number[]; intercept: number }
    > = {
      SAFE_ZONE: { weights: [], intercept: 0 },
      DANGER_ZONE: { weights: [], intercept: 0 },
      TREASURE_ZONE: { weights: [], intercept: 0 },
    };

    for (const c of LDA_CLASSES) {
      const mu_c = classMeans[c];
      const weights = matVec(invSigma, mu_c);
      const quadTerm = 0.5 * dot(mu_c, weights);
      const logPrior = Math.log(Math.max(1e-5, priors[c]));
      const intercept = -quadTerm + logPrior;

      discriminantCoefficients[c] = {
        weights,
        intercept,
      };
    }

    // 5. Compute 2D Projection directions (LD1 and LD2)
    // LD1: Separates Danger from Safe/Treasure (contrast vector)
    // LD2: Separates Treasure from Safe
    const vDangerDiff = classMeans.DANGER_ZONE.map(
      (val, idx) => val - classMeans.SAFE_ZONE[idx]
    );
    const vTreasureDiff = classMeans.TREASURE_ZONE.map(
      (val, idx) => val - classMeans.SAFE_ZONE[idx]
    );

    let ld1 = matVec(invSigma, vDangerDiff);
    let ld2 = matVec(invSigma, vTreasureDiff);

    // Gram-Schmidt orthogonalization so LD2 is orthogonal to LD1
    const norm1 = Math.sqrt(dot(ld1, ld1)) || 1;
    ld1 = ld1.map((x) => x / norm1);

    const projCoeff = dot(ld2, ld1);
    ld2 = ld2.map((x, idx) => x - projCoeff * ld1[idx]);
    const norm2 = Math.sqrt(dot(ld2, ld2)) || 1;
    ld2 = ld2.map((x) => x / norm2);

    // Projection matrix [numFeatures x 2]
    const projectionMatrix: number[][] = Array.from(
      { length: numFeatures },
      (_, i) => [ld1[i], ld2[i]]
    );

    this.model = {
      classes: LDA_CLASSES,
      featureIndices: featureKeys.map((_, i) => i),
      featureNames: featureKeys,
      classMeans,
      overallMean,
      priors,
      projectionMatrix,
      discriminantCoefficients,
    };

    return this.model;
  }

  predict(features: GameFeatures): {
    prediction: LDAZoneClass;
    scores: Record<LDAZoneClass, number>;
    coordinates: [number, number];
  } {
    if (!this.model) {
      return {
        prediction: 'SAFE_ZONE',
        scores: { SAFE_ZONE: 0, DANGER_ZONE: 0, TREASURE_ZONE: 0 },
        coordinates: [0, 0],
      };
    }

    const vec = this.model.featureNames.map((k) => features[k]);

    // Calculate discriminant score delta_c(x) = weights^T * x + intercept
    const scores: Record<LDAZoneClass, number> = {
      SAFE_ZONE: 0,
      DANGER_ZONE: 0,
      TREASURE_ZONE: 0,
    };

    let bestClass: LDAZoneClass = 'SAFE_ZONE';
    let maxScore = -Infinity;

    for (const c of LDA_CLASSES) {
      const { weights, intercept } = this.model.discriminantCoefficients[c];
      const score = dot(weights, vec) + intercept;
      scores[c] = Math.round(score * 100) / 100;
      if (score > maxScore) {
        maxScore = score;
        bestClass = c;
      }
    }

    // 2D Projection: center around overallMean and multiply by projection vectors
    const centered = vec.map((val, idx) => val - this.model!.overallMean[idx]);
    let ld1Coord = 0;
    let ld2Coord = 0;
    for (let i = 0; i < centered.length; i++) {
      ld1Coord += centered[i] * this.model.projectionMatrix[i][0];
      ld2Coord += centered[i] * this.model.projectionMatrix[i][1];
    }

    return {
      prediction: bestClass,
      scores,
      coordinates: [
        Math.round(ld1Coord * 100) / 100,
        Math.round(ld2Coord * 100) / 100,
      ],
    };
  }
}
