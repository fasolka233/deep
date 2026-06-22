/**
 * Общая логика приложения: навигация, состояние опроса, блок на главной
 */

const JOURNEY_PHASES = [
  { id: 'discover', label: 'Знакомство', pages: ['index.html'] },
  { id: 'orient', label: 'Подготовка', pages: ['survey.html'] },
  { id: 'consent', label: 'Согласие', pages: ['survey.html'] },
  { id: 'context', label: 'Контекст', pages: ['survey.html'] },
  { id: 'assess', label: 'Опрос', pages: ['survey.html'] },
  { id: 'understand', label: 'Результаты', pages: ['results.html'] }
];

/**
 * Состояния блока на главной:
 * - none — нет данных
 * - draft — начат опрос, до вопросов (согласие / контекст)
 * - draft_with_result — черновик + сохранённый профиль
 * - resume — есть ответы на вопросы
 * - resume_with_result — ответы + старый профиль
 * - review_pending — все вопросы отвечены, ждёт проверки на review
 * - result — профиль готов, сессии нет
 */
function getHomeSurveyProgress(session, answeredCount, questionTotal) {
  const answers = session.answers || {};
  const missing = getMissingQuestions(answers);

  if (session.consent && missing.length === 0) {
    return {
      pct: 92,
      label: 'Готово к проверке',
      detail: 'Все вопросы отвечены — осталось подтвердить и получить профиль',
      phase: 'review'
    };
  }

  if (answeredCount === 0) {
    if (!session.consent) {
      return {
        pct: 8,
        label: 'Подготовка',
        detail: 'Сначала — согласие на участие',
        phase: 'setup'
      };
    }
    return {
      pct: 18,
      label: 'Подготовка',
      detail: 'Далее — контекст (можно пропустить) и 24 вопроса',
      phase: 'setup'
    };
  }

  const pct = Math.min(88, Math.round((answeredCount / questionTotal) * 100));
  const nextQ = missing[0];
  const metricName = nextQ
    ? DEEP_CONFIG.METRIC_NAMES_RU[nextQ.metric] || nextQ.metric
    : '';
  const blockName = nextQ
    ? DEEP_CONFIG.BLOCK_LABELS[nextQ.block] || ''
    : '';

  return {
    pct,
    label: `${answeredCount} из ${questionTotal} вопросов`,
    detail: nextQ
      ? `Следующий блок: ${blockName || metricName}`
      : 'Почти готово',
    phase: 'questions'
  };
}

function resolveHomeStatus() {
  const session = loadSession();
  const result = loadResult();
  const answers = session.answers || {};
  const answeredCount = getAnsweredCount(answers);
  const questionTotal = DEEP_CONFIG.questions.length;
  const hasResult = !!(result && result.metrics);

  const hasSession =
    session.consent || answeredCount > 0 || (session.stepIndex > 0 && session.surveyVersion >= 2);

  if (!hasSession) {
    return {
      kind: hasResult ? 'result' : 'none',
      session,
      result,
      answeredCount,
      questionTotal,
      hasResult,
      hasSession: false,
      progress: null
    };
  }

  const firstQIdx = getFirstQuestionStepIndex();
  const missing = getMissingQuestions(answers);
  const isDraft = answeredCount === 0 && session.stepIndex < firstQIdx;
  const progress = getHomeSurveyProgress(session, answeredCount, questionTotal);

  let kind;
  if (missing.length === 0 && session.consent && !hasResult) {
    kind = 'review_pending';
  } else if (isDraft) {
    kind = hasResult ? 'draft_with_result' : 'draft';
  } else {
    kind = hasResult ? 'resume_with_result' : 'resume';
  }

  return {
    kind,
    session,
    result,
    answeredCount,
    questionTotal,
    hasResult,
    hasSession: true,
    progress
  };
}

/** @deprecated используйте resolveHomeStatus */
function getAppState() {
  const home = resolveHomeStatus();
  return {
    session: home.session,
    result: home.result,
    hasSession: home.hasSession,
    hasResult: home.hasResult,
    inProgress: home.hasSession,
    homeStatus: home.kind,
    answeredCount: home.answeredCount,
    questionTotal: home.questionTotal,
    isSurveyComplete: home.answeredCount >= home.questionTotal && home.session.consent,
    progress: home.progress
  };
}

function resetSurveyData() {
  clearSession();
  clearResult();
}

function applySurveyEntryIntent() {
  const params = new URLSearchParams(window.location.search);
  const fresh = params.get('fresh');

  if (fresh === 'full') {
    resetSurveyData();
    if (window.history.replaceState) {
      window.history.replaceState({}, '', 'survey.html');
    }
    return;
  }

  if (fresh === '1') {
    clearSession();
    if (window.history.replaceState) {
      window.history.replaceState({}, '', 'survey.html');
    }
  }
}

function initActiveNav() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === page) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function showToast(message, type = 'info') {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.className = `toast toast--${type} toast--visible`;
  toast.textContent = message;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('toast--visible');
  }, 2800);
}

function formatResultDate(iso) {
  return new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function bindHomeAction(id, handler) {
  document.getElementById(id)?.addEventListener('click', handler);
}

function renderOldResultNote(result) {
  return `
    <p class="home-status__note">
      <span class="home-status__note-label">Сохранённый профиль</span>
      CE ${result.ce} · ${result.ceZone?.label || getCEZone(result.ce).label}.
      Новый опрос заменит его после завершения.
      <a href="results.html">Открыть профиль</a>
    </p>
  `;
}

function renderHomeStatus(home) {
  const panel = document.getElementById('home-status');
  const heroCta = document.getElementById('home-cta-primary');
  const heroCtaWrap = document.querySelector('.home-cta');
  if (!panel) return;

  const setHero = (opts) => {
    if (!heroCta) return;
    heroCta.hidden = !!opts.hidden;
    heroCta.textContent = opts.text || 'Пройти опрос';
    heroCta.href = opts.href || 'survey.html';
    delete heroCta.dataset.retake;
    if (opts.retake) heroCta.dataset.retake = '1';
    heroCtaWrap?.classList.toggle('home-cta--compact', !!opts.hidden);
  };

  if (home.kind === 'none') {
    panel.hidden = true;
    setHero({ hidden: false, text: 'Пройти опрос', href: 'survey.html' });
    return;
  }

  panel.hidden = false;
  setHero({ hidden: true });

  const progressBar = (progress) =>
    progress
      ? `
      <div class="home-status__progress" role="progressbar" aria-valuenow="${progress.pct}" aria-valuemin="0" aria-valuemax="100">
        <div class="home-status__progress-fill" style="width:${progress.pct}%"></div>
      </div>
      <p class="home-status__detail">${progress.detail}</p>
    `
      : '';

  if (
    home.kind === 'draft' ||
    home.kind === 'draft_with_result' ||
    home.kind === 'resume' ||
    home.kind === 'resume_with_result' ||
    home.kind === 'review_pending'
  ) {
    const p = home.progress;
    const oldNote = home.hasResult ? renderOldResultNote(home.result) : '';
    const isDraft = home.kind === 'draft' || home.kind === 'draft_with_result';
    const isReview = home.kind === 'review_pending';

    const titles = {
      draft: 'Вы начали опрос',
      draft_with_result: 'Новый опрос начат',
      resume: 'Продолжить опрос',
      resume_with_result: 'Продолжить новый опрос',
      review_pending: 'Почти готово'
    };

    const texts = {
      draft: 'Осталось пройти подготовку и ответить на 24 вопроса.',
      draft_with_result:
        'Идёт новый проход. Старый профиль сохранён до завершения.',
      resume: p ? `${p.label} · ${p.pct}%` : '',
      resume_with_result: p ? `${p.label} · ${p.pct}%` : '',
      review_pending: p?.detail || 'Проверьте ответы и получите профиль.'
    };

    panel.className = `home-status home-status--progress${isDraft ? ' home-status--draft' : ''}${isReview ? ' home-status--review' : ''}`;
    panel.innerHTML = `
      <div class="home-status__head">
        <div class="home-status__icon" aria-hidden="true">${isReview ? '◎' : '◐'}</div>
        <div class="home-status__copy">
          <p class="home-status__eyebrow">${isReview ? 'Шаг 4 из 4' : isDraft ? 'Черновик' : 'Опрос не завершён'}</p>
          <h2 class="home-status__title">${titles[home.kind]}</h2>
          <p class="home-status__text">${texts[home.kind]}</p>
        </div>
      </div>
      ${progressBar(p)}
      ${oldNote}
      <div class="home-status__actions">
        <a href="survey.html" class="btn btn--primary">${isReview ? 'Проверить и завершить' : 'Продолжить'}</a>
        ${
          home.hasResult
            ? '<button type="button" class="btn btn--secondary" id="home-abandon-new">Отменить новый опрос</button>'
            : `<button type="button" class="btn btn--ghost" id="home-discard-progress">${isDraft ? 'Сбросить' : 'Начать сначала'}</button>`
        }
      </div>
    `;

    bindHomeAction('home-discard-progress', () => {
      const msg = isDraft
        ? 'Удалить черновик и начать опрос заново?'
        : 'Сбросить текущий прогресс? Ответы этого прохода будут удалены.';
      if (window.confirm(msg)) {
        clearSession();
        window.location.href = 'survey.html?fresh=1';
      }
    });

    bindHomeAction('home-abandon-new', () => {
      if (
        window.confirm(
          'Отменить новый опрос? Незавершённые ответы удалятся, сохранённый профиль останется.'
        )
      ) {
        clearSession();
        window.location.reload();
      }
    });
    return;
  }

  if (home.kind === 'result') {
    const ce = home.result.ce;
    const ceLabel = home.result.ceZone?.label || getCEZone(ce).label;
    const dateStr = formatResultDate(home.result.completedAt);

    setHero({
      hidden: false,
      text: 'Пройти опрос снова',
      href: 'survey.html',
      retake: true
    });

    panel.className = 'home-status home-status--done';
    panel.innerHTML = `
      <div class="home-status__head">
        <div class="home-status__icon home-status__icon--done" aria-hidden="true">✓</div>
        <div class="home-status__copy">
          <p class="home-status__eyebrow">Профиль готов</p>
          <h2 class="home-status__title">Ваш результат DEEP</h2>
          <p class="home-status__text">CE <strong>${ce}</strong> · ${ceLabel} · ${dateStr}</p>
        </div>
      </div>
      <div class="home-status__actions">
        <a href="results.html" class="btn btn--primary">Открыть профиль</a>
        <a href="results.html?download=pdf" class="btn btn--secondary">Скачать PDF</a>
        <button type="button" class="btn btn--ghost" id="home-retake">Пройти заново</button>
      </div>
    `;

    bindHomeAction('home-retake', () => {
      if (
        window.confirm(
          'Начать новый опрос? Текущий профиль будет удалён, ответы придётся пройти заново.'
        )
      ) {
        resetSurveyData();
        window.location.href = 'survey.html';
      }
    });
  }
}

function initHomeCjm() {
  const home = resolveHomeStatus();
  renderHomeStatus(home);

  document.getElementById('home-cta-primary')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (btn.dataset.retake === '1') {
      e.preventDefault();
      if (
        window.confirm(
          'Начать новый опрос? Текущий профиль будет удалён, ответы придётся пройти заново.'
        )
      ) {
        resetSurveyData();
        window.location.href = 'survey.html';
      }
    }
  });
}

function setupSurveyLeaveGuard() {
  window.addEventListener('beforeunload', (e) => {
    const home = resolveHomeStatus();
    if (home.hasSession) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initActiveNav();
  if (document.body.dataset.page === 'home') initHomeCjm();
  if (document.body.dataset.page === 'survey') setupSurveyLeaveGuard();
});
