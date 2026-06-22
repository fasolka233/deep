/**
 * Радарная диаграмма метрик DEEP (Chart.js)
 */

const ZONE_CHART_COLORS = {
  red: 'rgba(194, 78, 78, 0.6)',
  yellow: 'rgba(166, 124, 0, 0.6)',
  green: 'rgba(45, 143, 110, 0.6)'
};

const ZONE_BORDER_COLORS = {
  red: 'rgb(194, 78, 78)',
  yellow: 'rgb(166, 124, 0)',
  green: 'rgb(45, 143, 110)'
};

function renderRadarChart(canvas, result) {
  if (typeof Chart === 'undefined') return null;

  const labels = METRIC_ORDER.map((m) => m);
  const data = METRIC_ORDER.map((m) => getChartValue(m, result.metrics[m]));
  const pointColors = METRIC_ORDER.map((m) => ZONE_CHART_COLORS[result.zones[m].zone]);
  const borderColors = METRIC_ORDER.map((m) => ZONE_BORDER_COLORS[result.zones[m].zone]);

  Chart.defaults.color = '#6f6a62';
  Chart.defaults.borderColor = '#e8e2d8';

  return new Chart(canvas, {
    type: 'radar',
    data: {
      labels,
      datasets: [
        {
          label: 'Профиль DEEP',
          data,
          backgroundColor: 'rgba(61, 107, 158, 0.18)',
          borderColor: 'rgb(61, 107, 158)',
          borderWidth: 2,
          pointBackgroundColor: pointColors,
          pointBorderColor: borderColors,
          pointRadius: 5,
          pointHoverRadius: 7
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 25,
            backdropColor: 'transparent',
            color: '#9a948c'
          },
          grid: { color: 'rgba(232, 226, 216, 0.9)' },
          angleLines: { color: 'rgba(232, 226, 216, 0.8)' },
          pointLabels: {
            font: { size: 11, weight: '600' },
            color: '#2a2825'
          }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#ffffff',
          titleColor: '#2a2825',
          bodyColor: '#6f6a62',
          borderColor: '#e8e2d8',
          borderWidth: 1,
          callbacks: {
            label(ctx) {
              const m = METRIC_ORDER[ctx.dataIndex];
              const raw = result.metrics[m];
              const display =
                m === 'CSI' ? `CSI: ${formatMetricValue(m, raw)}` : `${raw} / 100`;
              return display;
            }
          }
        }
      }
    }
  });
}
