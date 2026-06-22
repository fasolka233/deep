/**
 * localStorage и экспорт результатов DEEP
 */

function loadSession() {
  try {
    const raw = sessionStorage.getItem(DEEP_CONFIG.SESSION_KEY);
    return raw ? JSON.parse(raw) : { stepIndex: 0, consent: false, demographics: {}, answers: {} };
  } catch {
    return { stepIndex: 0, consent: false, demographics: {}, answers: {} };
  }
}

function saveSession(session) {
  sessionStorage.setItem(DEEP_CONFIG.SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  sessionStorage.removeItem(DEEP_CONFIG.SESSION_KEY);
}

function saveResult(result) {
  localStorage.setItem(DEEP_CONFIG.STORAGE_KEY, JSON.stringify(result));
}

function loadResult() {
  try {
    const raw = localStorage.getItem(DEEP_CONFIG.STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearResult() {
  localStorage.removeItem(DEEP_CONFIG.STORAGE_KEY);
}

function downloadResult(result) {
  const date = new Date(result.completedAt);
  const dateStr = date.toISOString().slice(0, 10);
  const filename = `deep-result-${dateStr}.json`;
  const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function buildShareText(result) {
  const lines = [
    'Результаты опроса DEEP',
    `Дата: ${new Date(result.completedAt).toLocaleString('ru-RU')}`,
    `Общая вовлечённость (CE): ${result.ce} — ${result.ceZone?.label || ''}`,
    '',
    'Метрики:'
  ];

  METRIC_ORDER.forEach((m) => {
    const val = formatMetricValue(m, result.metrics[m]);
    const zone = result.zones[m];
    lines.push(`${m} (${DEEP_CONFIG.METRIC_NAMES_RU[m]}): ${val} — ${zone.label}`);
  });

  lines.push('', 'Опросная проекция DEEP. Не является медицинским или кадровым диагнозом.');
  return lines.join('\n');
}

async function shareResult(result) {
  const text = buildShareText(result);

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Результаты DEEP',
        text
      });
      return true;
    } catch (err) {
      if (err.name === 'AbortError') return false;
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    return 'clipboard';
  } catch {
    return false;
  }
}
