import { CARTEventClass, DataSample, LDAZoneClass, ModelMetrics } from './types';
import { CARTClassifier } from './cart';
import { LDAClassifier } from './lda';

export function evaluateCART(
  model: CARTClassifier,
  testSamples: DataSample[]
): ModelMetrics {
  const classes: CARTEventClass[] = [
    'SAFE',
    'ENEMY',
    'TRAP',
    'CLUE',
    'TREASURE',
    'LOCKED_DOOR',
  ];
  const n = testSamples.length;
  const matrix: number[][] = Array.from({ length: classes.length }, () =>
    new Array(classes.length).fill(0)
  );

  let correct = 0;

  for (const s of testSamples) {
    const { prediction } = model.predict(s.features);
    const trueIdx = classes.indexOf(s.cart_label);
    const predIdx = classes.indexOf(prediction);
    if (trueIdx !== -1 && predIdx !== -1) {
      matrix[trueIdx][predIdx]++;
      if (trueIdx === predIdx) correct++;
    }
  }

  const accuracy = Math.round((correct / n) * 1000) / 1000;
  const precision: Record<string, number> = {};
  const recall: Record<string, number> = {};
  const f1Score: Record<string, number> = {};
  let sumF1 = 0;

  classes.forEach((c, i) => {
    const tp = matrix[i][i];
    let totalPred = 0;
    let totalTrue = 0;
    for (let r = 0; r < classes.length; r++) totalPred += matrix[r][i];
    for (let col = 0; col < classes.length; col++) totalTrue += matrix[i][col];

    const p = totalPred > 0 ? tp / totalPred : 0;
    const r = totalTrue > 0 ? tp / totalTrue : 0;
    const f1 = p + r > 0 ? (2 * p * r) / (p + r) : 0;

    precision[c] = Math.round(p * 1000) / 1000;
    recall[c] = Math.round(r * 1000) / 1000;
    f1Score[c] = Math.round(f1 * 1000) / 1000;
    sumF1 += f1;
  });

  const macroF1 = Math.round((sumF1 / classes.length) * 1000) / 1000;

  return {
    accuracy,
    precision,
    recall,
    f1Score,
    macroF1,
    confusionMatrix: {
      labels: classes,
      matrix,
    },
  };
}

export function evaluateLDA(
  model: LDAClassifier,
  testSamples: DataSample[]
): ModelMetrics {
  const classes: LDAZoneClass[] = ['SAFE_ZONE', 'DANGER_ZONE', 'TREASURE_ZONE'];
  const n = testSamples.length;
  const matrix: number[][] = Array.from({ length: classes.length }, () =>
    new Array(classes.length).fill(0)
  );

  let correct = 0;

  for (const s of testSamples) {
    const { prediction } = model.predict(s.features);
    const trueIdx = classes.indexOf(s.lda_label);
    const predIdx = classes.indexOf(prediction);
    if (trueIdx !== -1 && predIdx !== -1) {
      matrix[trueIdx][predIdx]++;
      if (trueIdx === predIdx) correct++;
    }
  }

  const accuracy = Math.round((correct / n) * 1000) / 1000;
  const precision: Record<string, number> = {};
  const recall: Record<string, number> = {};
  const f1Score: Record<string, number> = {};
  let sumF1 = 0;

  classes.forEach((c, i) => {
    const tp = matrix[i][i];
    let totalPred = 0;
    let totalTrue = 0;
    for (let r = 0; r < classes.length; r++) totalPred += matrix[r][i];
    for (let col = 0; col < classes.length; col++) totalTrue += matrix[i][col];

    const p = totalPred > 0 ? tp / totalPred : 0;
    const r = totalTrue > 0 ? tp / totalTrue : 0;
    const f1 = p + r > 0 ? (2 * p * r) / (p + r) : 0;

    precision[c] = Math.round(p * 1000) / 1000;
    recall[c] = Math.round(r * 1000) / 1000;
    f1Score[c] = Math.round(f1 * 1000) / 1000;
    sumF1 += f1;
  });

  const macroF1 = Math.round((sumF1 / classes.length) * 1000) / 1000;

  return {
    accuracy,
    precision,
    recall,
    f1Score,
    macroF1,
    confusionMatrix: {
      labels: classes,
      matrix,
    },
  };
}
