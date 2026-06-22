/**
 * Расчёт метрик DEEP: нормализация, агрегация, зоны, CE
 */

const METRIC_ORDER = ['DFI', 'CCR', 'CSI', 'PRS', 'VOI', 'LVR', 'NCI', 'ARP'];

const WEIGHTS = { objective: 0.4, subjective: 0.3, comparative: 0.3 };

const INVERSE_METRICS = ['CCR', 'ARP'];

/**
 * @param {number} rawAnswer — 1–5 для likert, 0–5 для numeric (индекс опции)
 * @param {object} question
 * @returns {number} 0–100
 */
function normalizeAnswer(rawAnswer, question) {
  if (question.type === 'numeric') {
    const idx = Number(rawAnswer);
    const map = question.numericMap;
    return map[idx] ?? map[map.length - 1];
  }

  const x = Number(rawAnswer);
  if (question.reverse) {
    return (5 - x) * 25;
  }
  return (x - 1) * 25;
}

/**
 * @param {Record<string, number|string>} answers — id вопроса → значение
 * @returns {Record<string, number>} нормализованные значения по id
 */
function normalizeAllAnswers(answers) {
  const normalized = {};
  DEEP_CONFIG.questions.forEach((q) => {
    const raw = answers[q.id];
    if (raw !== undefined && raw !== null && raw !== '') {
      normalized[q.id] = normalizeAnswer(raw, q);
    }
  });
  return normalized;
}

/**
 * @param {string} metric
 * @param {Record<string, number>} normalized
 * @returns {{ objective: number, subjective: number, comparative: number }}
 */
function getMetricComponents(metric, normalized) {
  const qs = DEEP_CONFIG.questions.filter((q) => q.metric === metric);
  const result = { objective: 0, subjective: 0, comparative: 0 };
  qs.forEach((q) => {
    result[q.lens] = normalized[q.id] ?? 0;
  });
  return result;
}

function weightedAverage(components) {
  return (
    WEIGHTS.objective * components.objective +
    WEIGHTS.subjective * components.subjective +
    WEIGHTS.comparative * components.comparative
  );
}

/**
 * @param {Record<string, number|string>} answers
 * @returns {{ metrics: Record<string, number>, normalized: Record<string, number> }}
 */
function calculateMetrics(answers) {
  const normalized = normalizeAllAnswers(answers);
  const metrics = {};

  ['DFI', 'PRS', 'VOI', 'LVR', 'NCI'].forEach((m) => {
    metrics[m] = Math.round(weightedAverage(getMetricComponents(m, normalized)));
  });

  const ccrInner = weightedAverage(getMetricComponents('CCR', normalized));
  metrics.CCR = Math.round(100 - ccrInner);

  const arpComponents = getMetricComponents('ARP', normalized);
  const arpInner =
    WEIGHTS.objective * arpComponents.objective +
    WEIGHTS.subjective * arpComponents.subjective +
    WEIGHTS.comparative * arpComponents.comparative;
  metrics.ARP = Math.round(100 - arpInner);

  const csiInner = weightedAverage(getMetricComponents('CSI', normalized));
  metrics.CSI = Math.round((csiInner - 50) * 2);

  return { metrics, normalized };
}

/**
 * @param {string} metric
 * @param {number} value
 * @returns {{ zone: 'red'|'yellow'|'green', label: string }}
 */
function getZone(metric, value) {
  const zones = {
    DFI: {
      red: [0, 35],
      yellow: [35, 60],
      green: [60, 100],
      labels: { red: 'Низкая концентрация', yellow: 'Зона внимания', green: 'Здоровый уровень' }
    },
    CCR: {
      red: [60, 100],
      yellow: [35, 60],
      green: [0, 35],
      labels: { red: 'Высокая размытость', yellow: 'Зона внимания', green: 'Низкие отвлечения' }
    },
    CSI: {
      red: [-100, -30],
      yellow: [-30, 20],
      green: [20, 100],
      labels: { red: 'Негативный тон', yellow: 'Нейтральный', green: 'Позитивный' }
    },
    PRS: {
      red: [0, 35],
      yellow: [35, 60],
      green: [60, 100],
      labels: { red: 'Нет признания', yellow: 'Умеренное', green: 'Высокое признание' }
    },
    VOI: {
      red: [0, 30],
      yellow: [30, 55],
      green: [55, 100],
      labels: { red: 'Минимум активности', yellow: 'Умеренная', green: 'Высокая инициатива' }
    },
    LVR: {
      red: [0, 35],
      yellow: [35, 60],
      green: [60, 100],
      labels: { red: 'Нет развития', yellow: 'Медленное', green: 'Активное обучение' }
    },
    NCI: {
      red: [0, 35],
      yellow: [35, 60],
      green: [60, 100],
      labels: { red: 'Изоляция', yellow: 'Умеренная связность', green: 'Высокая центральность' }
    },
    ARP: {
      red: [60, 100],
      yellow: [35, 60],
      green: [0, 35],
      labels: { red: 'Высокий риск', yellow: 'Зона мониторинга', green: 'Низкий риск ухода' }
    }
  };

  const z = zones[metric];
  if (!z) return { zone: 'yellow', label: '—' };

  if (metric === 'CSI') {
    if (value < -30) return { zone: 'red', label: z.labels.red };
    if (value <= 20) return { zone: 'yellow', label: z.labels.yellow };
    return { zone: 'green', label: z.labels.green };
  }

  if (INVERSE_METRICS.includes(metric)) {
    if (value >= 60) return { zone: 'red', label: z.labels.red };
    if (value >= 35) return { zone: 'yellow', label: z.labels.yellow };
    return { zone: 'green', label: z.labels.green };
  }

  if (metric === 'VOI') {
    if (value < 30) return { zone: 'red', label: z.labels.red };
    if (value <= 55) return { zone: 'yellow', label: z.labels.yellow };
    return { zone: 'green', label: z.labels.green };
  }

  if (value < 35) return { zone: 'red', label: z.labels.red };
  if (value <= 60) return { zone: 'yellow', label: z.labels.yellow };
  return { zone: 'green', label: z.labels.green };
}

/**
 * @param {Record<string, number>} metrics
 * @returns {Record<string, { zone: string, label: string }>}
 */
function getAllZones(metrics) {
  const zones = {};
  METRIC_ORDER.forEach((m) => {
    zones[m] = getZone(m, metrics[m]);
  });
  return zones;
}

/**
 * @param {Record<string, number>} metrics
 * @returns {number}
 */
function calculateCE(metrics) {
  const positiveScores = [
    metrics.DFI,
    metrics.PRS,
    metrics.VOI,
    metrics.LVR,
    metrics.NCI,
    100 - metrics.CCR,
    100 - metrics.ARP,
    (metrics.CSI + 100) / 2
  ];
  const sum = positiveScores.reduce((a, b) => a + b, 0);
  return Math.round(sum / positiveScores.length);
}

/**
 * @param {number} ce
 * @returns {{ zone: string, label: string }}
 */
function getCEZone(ce) {
  const t = DEEP_CONFIG.CE_THRESHOLDS;
  if (ce < t.red) return { zone: 'red', label: 'Низкая общая вовлечённость' };
  if (ce <= t.yellow) return { zone: 'yellow', label: 'Умеренная вовлечённость' };
  return { zone: 'green', label: 'Высокая вовлечённость' };
}

/**
 * Значение метрики для радар-диаграммы (0–100)
 * @param {string} metric
 * @param {number} value
 */
function getChartValue(metric, value) {
  if (metric === 'CSI') {
    return Math.round((value + 100) / 2);
  }
  return value;
}

/**
 * Форматирование значения для отображения
 */
function formatMetricValue(metric, value) {
  if (metric === 'CSI') {
    return (value > 0 ? '+' : '') + value;
  }
  return String(value);
}

/**
 * Полный расчёт результата
 * @param {object} payload — { answers, demographics }
 */
function buildResult(payload) {
  const { metrics, normalized } = calculateMetrics(payload.answers);
  const zones = getAllZones(metrics);
  const ce = calculateCE(metrics);
  const ceZone = getCEZone(ce);

  return {
    completedAt: new Date().toISOString(),
    demographics: payload.demographics || {},
    answers: payload.answers,
    normalized,
    metrics,
    zones,
    ce,
    ceZone
  };
}
