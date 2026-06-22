/**
 * Страница результатов DEEP — CE hero, карточки метрик, insights, PDF
 */
(function initResults() {
  const emptyState = document.getElementById('empty-state');
  const resultsContent = document.getElementById('results-content');
  const resultsDate = document.getElementById('results-date');
  const ceHero = document.getElementById('ce-hero');
  const zoneLegend = document.getElementById('zone-legend');
  const metricsGrid = document.getElementById('metrics-grid');
  const metricsTbody = document.getElementById('metrics-tbody');
  const insightsBlock = document.getElementById('insights-block');
  const btnPdf = document.getElementById('btn-pdf');
  const btnRetake = document.getElementById('btn-retake');
  const exportRoot = document.getElementById('results-export');

  const ZONE_LABELS = {
    red: 'Внимание',
    yellow: 'Развитие',
    green: 'Сильная сторона'
  };

  const result = loadResult();

  if (!result || !result.metrics) {
    emptyState.hidden = false;
    resultsContent.hidden = true;
    return;
  }

  emptyState.hidden = true;
  resultsContent.hidden = false;

  const date = new Date(result.completedAt);
  const ceZone = result.ceZone || getCEZone(result.ce);
  const zoneCounts = { red: 0, yellow: 0, green: 0 };

  METRIC_ORDER.forEach((m) => {
    const z = result.zones[m]?.zone || 'yellow';
    if (zoneCounts[z] !== undefined) zoneCounts[z] += 1;
  });

  resultsDate.textContent = `Пройдено ${date.toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })}`;

  if (ceHero) {
    ceHero.className = `results-ce card results-ce--${ceZone.zone}`;
    ceHero.innerHTML = `
      <div class="results-ce__ring">
        <div class="ce-score-ring ce-score-ring--${ceZone.zone}" aria-label="CE ${result.ce}">
          <span class="ce-score-ring__value">${result.ce}</span>
          <span class="ce-score-ring__label">CE</span>
        </div>
      </div>
      <div class="results-ce__body">
        <span class="zone-badge zone-badge--${ceZone.zone} results-ce__badge">${ceZone.label}</span>
        <h2 class="results-ce__title">Сводная вовлечённость</h2>
        <p class="results-ce__desc">CE — сводный индекс по восьми метрикам (0–100). Чем выше значение, тем устойчивее профиль вовлечённости.</p>
      </div>
    `;
  }

  if (zoneLegend) {
    zoneLegend.innerHTML = ['red', 'yellow', 'green']
      .map(
        (z) => `
        <div class="results-zone-pill results-zone-pill--${z}">
          <span class="results-zone-pill__count">${zoneCounts[z]}</span>
          <span class="results-zone-pill__label">${ZONE_LABELS[z]}</span>
        </div>
      `
      )
      .join('');
  }

  if (metricsGrid) {
    metricsGrid.innerHTML = METRIC_ORDER.map((m) => {
      const val = result.metrics[m];
      const displayVal = formatMetricValue(m, val);
      const zone = result.zones[m];
      const chartVal = getChartValue(m, val);
      const barColor =
        zone.zone === 'red'
          ? 'var(--zone-red)'
          : zone.zone === 'yellow'
            ? 'var(--zone-yellow)'
            : 'var(--zone-green)';

      return `
        <article class="metric-card metric-card--${zone.zone}">
          <div class="metric-card__top">
            <div class="metric-card__code">${m}</div>
            <span class="zone-badge zone-badge--${zone.zone}">${zone.label}</span>
          </div>
          <div class="metric-card__name">${DEEP_CONFIG.METRIC_NAMES_RU[m]}</div>
          <div class="metric-card__value">${displayVal}</div>
          <div class="metric-card__bar">
            <div class="metric-card__bar-fill" style="width:${chartVal}%;background:${barColor}"></div>
          </div>
        </article>
      `;
    }).join('');
  }

  if (metricsTbody) {
    metricsTbody.innerHTML = METRIC_ORDER.map((m) => {
      const val = formatMetricValue(m, result.metrics[m]);
      const zone = result.zones[m];
      return `
        <tr>
          <td><strong>${m}</strong><br><span class="metrics-table__name">${DEEP_CONFIG.METRIC_NAMES_RU[m]}</span></td>
          <td class="${m === 'CSI' ? 'metric-value--csi' : ''}">${val}</td>
          <td><span class="zone-badge zone-badge--${zone.zone}">${zone.label}</span></td>
          <td>${DEEP_CONFIG.METRIC_LABELS[m]}</td>
        </tr>
      `;
    }).join('');
  }

  insightsBlock.innerHTML = `
    <div class="results-section-head">
      <h2 class="page-h2">Что из этого следует</h2>
      <p class="results-section-head__sub">Персональные выводы по вашему профилю</p>
    </div>
    <div class="insights-body">${buildInsightsHtml(result)}</div>
  `;

  const canvas = document.getElementById('radar-chart');
  if (canvas) {
    renderRadarChart(canvas, result);
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('download') === 'pdf' && btnPdf) {
    setTimeout(() => btnPdf.click(), 400);
  }

  btnPdf?.addEventListener('click', async () => {
    const label = btnPdf.textContent.trim();
    btnPdf.disabled = true;
    btnPdf.classList.add('btn--loading');
    btnPdf.innerHTML = '<span class="btn__spinner" aria-hidden="true"></span> Готовим PDF…';

    try {
      await downloadResultPdf(exportRoot);
      showToast('PDF сохранён', 'success');
    } catch {
      showToast('Не удалось создать PDF. Попробуйте ещё раз.', 'info');
    } finally {
      btnPdf.disabled = false;
      btnPdf.classList.remove('btn--loading');
      btnPdf.innerHTML = '<span class="btn__icon" aria-hidden="true">↓</span> Скачать PDF';
    }
  });

  btnRetake?.addEventListener('click', (e) => {
    if (
      !window.confirm(
        'Начать новый опрос? Текущий профиль и прогресс будут удалены.'
      )
    ) {
      e.preventDefault();
      return;
    }
    resetSurveyData();
  });
})();
