/**
 * Wizard опроса DEEP
 */
(function initSurvey() {
  const contentEl = document.getElementById('survey-content');
  const surveyCard = document.getElementById('survey-card');
  const surveyActions = document.getElementById('survey-actions');
  const surveyProcessing = document.getElementById('survey-processing');
  const progressWrap = document.getElementById('progress-wrap');
  const progressText = document.getElementById('progress-text');
  const progressPercent = document.getElementById('progress-percent');
  const progressFill = document.getElementById('progress-fill');
  const progressBar = document.querySelector('.progress-bar');
  const phaseStepper = document.getElementById('phase-stepper');
  const blockProgress = document.getElementById('block-progress');
  const blockProgressText = document.getElementById('block-progress-text');
  const blockProgressDots = document.getElementById('block-progress-dots');
  const surveyResume = document.getElementById('survey-resume');
  const surveyResumeText = document.getElementById('survey-resume-text');
  const surveyResumeGo = document.getElementById('survey-resume-go');
  const surveyTopHint = document.getElementById('survey-top-hint');
  const btnBack = document.getElementById('btn-back');
  const btnNext = document.getElementById('btn-next');
  const btnSkip = document.getElementById('btn-skip');
  const formError = document.getElementById('form-error');

  const PHASE_IDS = ['orient', 'consent', 'context', 'assess'];
  const PHASE_LABELS = ['Подготовка', 'Согласие', 'Контекст', 'Опрос'];
  const FIRST_Q_IDX = getFirstQuestionStepIndex();

  if (typeof applySurveyEntryIntent === 'function') {
    applySurveyEntryIntent();
  }

  let session = migrateSession(loadSession());

  function migrateSession(s) {
    const answers = s.answers || {};
    if (s.surveyVersion === 3) {
      if (s.stepIndex >= TOTAL_STEPS) s.stepIndex = TOTAL_STEPS - 1;
      return s;
    }

    const base = {
      stepIndex: 0,
      consent: !!s.consent,
      demographics: s.demographics || {},
      answers,
      surveyVersion: 3
    };

    if (s.surveyVersion === 2 || Object.keys(answers).length > 0 || s.consent) {
      base.stepIndex = findResumeStepIndex(base);
    }

    return base;
  }

  function getActiveStep() {
    return SURVEY_STEPS[session.stepIndex];
  }

  /** Текущий ответ на шаге-вопросе (DOM или session), включая индекс 0 */
  function getQuestionAnswerValue(question) {
    const qid = question.id;
    const hidden = contentEl.querySelector('#likert-value');
    if (hidden && hidden.value !== '') {
      const n = Number(hidden.value);
      if (!Number.isNaN(n)) return n;
    }

    const radio = contentEl.querySelector('input[type="radio"][name="answer"]:checked');
    if (radio) {
      const n = Number(radio.value);
      if (!Number.isNaN(n)) return n;
    }

    if (Object.prototype.hasOwnProperty.call(session.answers, qid)) {
      const n = Number(session.answers[qid]);
      if (!Number.isNaN(n)) return n;
    }

    return undefined;
  }

  function hasQuestionAnswer(question) {
    return getQuestionAnswerValue(question) !== undefined;
  }

  function setQuestionAnswer(question, value) {
    session.answers[question.id] = value;
    saveSession(session);
    showError('');
    updateNextButtonState();
  }

  function updateLikertUI(question, value) {
    const hidden = contentEl.querySelector('#likert-value');
    const picked = contentEl.querySelector('#likert-picked');
    if (hidden) hidden.value = String(value);
    contentEl.querySelectorAll('.likert-btn').forEach((btn) => {
      const v = Number(btn.dataset.value);
      const on = v === value;
      btn.classList.toggle('likert-btn--selected', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (picked) {
      picked.textContent = question.scaleLabels[value - 1] || question.scaleLabels[value] || '';
    }
  }

  function showError(msg) {
    formError.textContent = msg;
    formError.hidden = !msg;
  }

  function persistCurrentAnswers() {
    const step = getActiveStep();
    if (step.type === 'question') {
      const val = getQuestionAnswerValue(step.question);
      if (val !== undefined) {
        session.answers[step.question.id] = val;
        saveSession(session);
      }
    }
    if (step.type === 'demographics') {
      DEEP_CONFIG.demographics.forEach((field) => {
        const select = document.getElementById(`demo-${field.id}`);
        if (select?.value) session.demographics[field.id] = select.value;
        else delete session.demographics[field.id];
      });
      saveSession(session);
    }
  }

  function updateNextButtonState() {
    const step = getActiveStep();

    if (step.type === 'consent') {
      btnNext.disabled = !session.consent;
      return;
    }

    if (step.type === 'question') {
      btnNext.disabled = !hasQuestionAnswer(step.question);
      return;
    }

    if (step.type === 'review') {
      btnNext.disabled = getMissingQuestions(session.answers).length > 0;
      btnNext.textContent = 'Получить результат';
      return;
    }

    btnNext.disabled = false;
  }

  function updateResumeBanner() {
    const answered = getAnsweredCount(session.answers);
    const missing = getMissingQuestions(session.answers);
    const inQuestions =
      session.stepIndex >= FIRST_Q_IDX && session.stepIndex < getReviewStepIndex();

    if (surveyTopHint) {
      if (answered > 0 && inQuestions) {
        surveyTopHint.hidden = false;
        surveyTopHint.textContent = `Сохранено: ${answered} из 24`;
      } else {
        surveyTopHint.hidden = true;
      }
    }

    if (!surveyResume) return;
    if (answered > 0 && missing.length > 0 && session.stepIndex >= FIRST_Q_IDX) {
      surveyResume.hidden = false;
      surveyResumeText.textContent = `Осталось ответить: ${missing.length} ${pluralizeQuestions(missing.length)}`;
      surveyResumeGo.onclick = () => jumpToStep(findResumeStepIndex(session));
    } else {
      surveyResume.hidden = true;
    }
  }

  function pluralizeQuestions(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'вопрос';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'вопроса';
    return 'вопросов';
  }

  function updateBlockProgress(step) {
    if (!blockProgress || step.type !== 'question') {
      if (blockProgress) blockProgress.hidden = true;
      return;
    }
    const info = getBlockProgress(step.question.block);
    blockProgress.hidden = false;
    blockProgressText.textContent = `Блок ${info.current} из ${info.total}: ${info.name}`;
    blockProgressDots.innerHTML = Array.from({ length: info.total }, (_, i) => {
      let cls = 'block-dot';
      if (i + 1 < info.current) cls += ' block-dot--done';
      if (i + 1 === info.current) cls += ' block-dot--active';
      return `<span class="${cls}"></span>`;
    }).join('');
  }

  function updatePhaseStepper(step) {
    if (!phaseStepper) return;
    const phase = getStepPhase(step);
    const phaseIdx = PHASE_IDS.indexOf(phase);
    phaseStepper.innerHTML = PHASE_IDS.map((_, i) => {
      let cls = 'phase-step-item';
      if (i < phaseIdx) cls += ' phase-step-item--done';
      else if (i === phaseIdx) cls += ' phase-step-item--active';
      return `<div class="${cls}"><span class="phase-step__bar" aria-hidden="true"></span><span class="phase-step__label">${PHASE_LABELS[i]}</span></div>`;
    }).join('');
  }

  function updateProgress() {
    const idx = session.stepIndex;
    const step = getActiveStep();
    let pct;
    let label;

    progressWrap.hidden = false;
    updatePhaseStepper(step);
    updateBlockProgress(step);
    updateResumeBanner();

    const qProgress = getQuestionProgress(idx);
    if (qProgress) {
      pct = Math.round((qProgress.current / qProgress.total) * 100);
      label = `Вопрос ${qProgress.current} из ${qProgress.total}`;
      const left = Math.max(1, Math.ceil((qProgress.total - qProgress.current) * 0.25));
      label += ` · ~${left} мин`;
    } else if (step.type === 'review') {
      pct = 100;
      label = 'Проверка ответов';
    } else if (step.type === 'intro') {
      pct = Math.round((1 / SETUP_STEP_COUNT) * 30);
      label = `Подготовка · шаг 1 из ${SETUP_STEP_COUNT}`;
    } else if (step.type === 'consent') {
      pct = Math.round((2 / SETUP_STEP_COUNT) * 30);
      label = `Согласие · шаг 2 из ${SETUP_STEP_COUNT}`;
    } else if (step.type === 'demographics') {
      pct = 30;
      label = `Контекст · шаг 3 из ${SETUP_STEP_COUNT} (необязательно)`;
    } else {
      pct = Math.round(((idx + 1) / TOTAL_STEPS) * 100);
      label = `Шаг ${idx + 1}`;
    }

    progressText.textContent = label;
    progressPercent.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
    if (progressBar) progressBar.setAttribute('aria-valuenow', String(pct));

    btnBack.hidden = idx === 0;
    if (step.type !== 'review') {
      btnNext.textContent =
        step.type === 'intro' ? 'Понятно, начать' : 'Далее';
    }

    if (btnSkip) btnSkip.hidden = step.type !== 'demographics';

    updateNextButtonState();
  }

  function focusStep() {
    const step = getActiveStep();
    requestAnimationFrame(() => {
      if (step.type === 'consent') {
        document.getElementById('consent-checkbox')?.focus();
      } else if (step.type === 'question' && step.question.type === 'likert') {
        const selected = contentEl.querySelector('.likert-btn--selected');
        (selected || contentEl.querySelector('.likert-btn'))?.focus();
      } else if (step.type === 'question') {
        const checked = contentEl.querySelector('input[type="radio"][name="answer"]:checked');
        const first = contentEl.querySelector('input[type="radio"][name="answer"]');
        (checked || first)?.focus();
      } else if (step.type === 'demographics') {
        contentEl.querySelector('select')?.focus();
      } else {
        btnNext.focus();
      }
    });
  }

  function renderIntro() {
    contentEl.innerHTML = `
      <h2 class="page-title">Перед началом</h2>
      <p class="page-lead">Один вопрос на экран. Всего 24, плюс короткая подготовка — около 6 минут.</p>
      <ul class="intro-list">
        <li><strong>1.</strong> Согласие на локальное хранение ответов</li>
        <li><strong>2.</strong> Контекст о работе — по желанию</li>
        <li><strong>3.</strong> Четыре блока: когнитивный, эмоциональный, поведенческий, организационный</li>
        <li><strong>4.</strong> Проверка и расчёт профиля</li>
      </ul>
      <p class="survey-tip">Отвечайте так, как есть на самом деле — так результат будет полезнее. Прогресс сохраняется, можно вернуться позже.</p>
    `;
  }

  function renderConsent() {
    contentEl.innerHTML = `
      <h2 class="page-title">Согласие на участие</h2>
      <p class="page-lead"><a href="ethics.html" target="_blank" rel="noopener">Как мы обращаемся с данными</a> — без сервера, без регистрации, только ваш браузер.</p>
      <label class="consent-label">
        <input type="checkbox" id="consent-checkbox" ${session.consent ? 'checked' : ''}>
        <span>Согласен(на) на сохранение ответов в этом браузере для расчёта и просмотра результата.</span>
      </label>
    `;
    const cb = document.getElementById('consent-checkbox');
    cb.addEventListener('change', () => {
      session.consent = cb.checked;
      saveSession(session);
      updateNextButtonState();
    });
  }

  function renderDemographics() {
    const fieldsHtml = DEEP_CONFIG.demographics
      .map((field) => {
        const saved = session.demographics[field.id] || '';
        const optionsHtml = field.options
          .map(
            (o) =>
              `<option value="${o.value}" ${saved === o.value ? 'selected' : ''}>${o.label}</option>`
          )
          .join('');
        return `
          <div class="form-field">
            <label for="demo-${field.id}">${field.label}</label>
            <select id="demo-${field.id}">
              <option value="">— Не указывать —</option>
              ${optionsHtml}
            </select>
          </div>
        `;
      })
      .join('');

    contentEl.innerHTML = `
      <h2 class="page-title">Контекст</h2>
      <p class="demographics-note">Не влияет на метрики. Заполните по желанию или пропустите.</p>
      ${fieldsHtml}
    `;
  }

  function escapeAttr(str) {
    return String(str).replace(/"/g, '&quot;');
  }

  function buildLikertCompact(q, saved) {
    const minLabel = q.scaleLabels[0] || '1';
    const maxLabel = q.scaleLabels[4] || '5';
    const buttons = [1, 2, 3, 4, 5]
      .map((val) => {
        const full = q.scaleLabels[val - 1] || String(val);
        const selected = Number(saved) === val;
        return `<button type="button" class="likert-btn${selected ? ' likert-btn--selected' : ''}" data-value="${val}" title="${escapeAttr(full)}" aria-label="${escapeAttr(full)}" aria-pressed="${selected}">${val}</button>`;
      })
      .join('');

    const pickedText =
      saved !== undefined
        ? q.scaleLabels[saved - 1] || q.scaleLabels[saved] || ''
        : 'Выберите цифру от 1 до 5';

    return `
      <div class="likert-compact" role="group" aria-label="Шкала от 1 до 5">
        <div class="likert-compact__anchors">
          <span>${minLabel}</span>
          <span>${maxLabel}</span>
        </div>
        <div class="likert-compact__buttons">${buttons}</div>
        <input type="hidden" name="answer" id="likert-value" value="${saved !== undefined ? saved : ''}">
        <p class="likert-compact__picked" id="likert-picked">${pickedText}</p>
      </div>
    `;
  }

  function renderQuestion(q) {
    const saved = session.answers[q.id];
    const metricName = DEEP_CONFIG.METRIC_NAMES_RU[q.metric] || q.metric;
    const lensName = DEEP_CONFIG.LENS_LABELS[q.lens] || q.lens;
    const qProgress = getQuestionProgress(session.stepIndex);
    const qIdx = DEEP_CONFIG.questions.findIndex((x) => x.id === q.id);
    const isNewBlock = qIdx === 0 || DEEP_CONFIG.questions[qIdx - 1].block !== q.block;
    const blockBanner = isNewBlock
      ? `<div class="block-transition">Начинаем блок «${DEEP_CONFIG.BLOCK_LABELS[q.block]}»</div>`
      : '';

    let optionsHtml;
    if (q.type === 'numeric') {
      optionsHtml = q.scaleLabels
        .map((label, i) => {
          const checked = Number(saved) === i ? 'checked' : '';
          return `
            <label class="scale-option">
              <input type="radio" name="answer" value="${i}" ${checked}>
              <span class="scale-option__label">${label}</span>
            </label>
          `;
        })
        .join('');
    } else {
      optionsHtml = buildLikertCompact(q, saved);
    }

    const hint =
      q.type === 'likert'
        ? 'Цифры 1–5 · Enter — далее'
        : 'Выберите вариант · Enter — далее';

    contentEl.innerHTML = `
      ${blockBanner}
      <p class="question-block__metric">${q.metric} · ${metricName}</p>
      <p class="question-block__lens">${lensName}</p>
      <p class="question-block__text">${q.text}</p>
      <fieldset class="scale-options ${q.type === 'likert' ? 'scale-options--compact' : ''}" aria-label="Варианты ответа">
        ${optionsHtml}
      </fieldset>
      <p class="question-foot">Вопрос ${qProgress.current} из ${qProgress.total} · ${hint}</p>
    `;
  }

  function renderReview() {
    const answered = getAnsweredCount(session.answers);
    const missing = getMissingQuestions(session.answers);
    const total = DEEP_CONFIG.questions.length;

    let missingHtml = '';
    if (missing.length > 0) {
      missingHtml = `
        <div class="review-missing">
          <p><strong>Не хватает ${missing.length} ${pluralizeQuestions(missing.length)}:</strong></p>
          <ul class="review-missing__list">
            ${missing
              .map(
                (q) =>
                  `<li><button type="button" class="review-jump" data-qid="${q.id}">№${DEEP_CONFIG.questions.findIndex((x) => x.id === q.id) + 1} · ${q.metric}</button></li>`
              )
              .join('')}
          </ul>
        </div>
      `;
    }

    contentEl.innerHTML = `
      <h2 class="page-title">Проверьте ответы</h2>
      <p class="page-lead">Заполнено <strong>${answered} из ${total}</strong>. Кнопка «Назад» — вернуться и изменить ответ.</p>
      <div class="review-progress">
        <div class="review-progress__fill" style="width:${Math.round((answered / total) * 100)}%"></div>
      </div>
      ${missing.length === 0 ? '<p class="review-ok">Всё готово — нажмите «Получить результат».</p>' : missingHtml}
    `;

    contentEl.querySelectorAll('.review-jump').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        jumpToStep(getStepIndexForQuestionId(btn.dataset.qid));
      });
    });
  }

  function jumpToStep(index) {
    persistCurrentAnswers();
    session.stepIndex = index;
    saveSession(session);
    renderStep();
  }

  function renderStep() {
    showError('');
    const step = getActiveStep();

    updateProgress();

    if (surveyCard) {
      surveyCard.classList.remove('survey-card');
      void surveyCard.offsetWidth;
      surveyCard.classList.add('survey-card');
    }

    if (step.type === 'intro') renderIntro();
    else if (step.type === 'consent') renderConsent();
    else if (step.type === 'demographics') renderDemographics();
    else if (step.type === 'question') renderQuestion(step.question);
    else if (step.type === 'review') renderReview();

    updateNextButtonState();
    focusStep();
  }

  function validateCurrentStep() {
    const step = getActiveStep();

    if (step.type === 'consent') {
      if (!session.consent) {
        showError('Отметьте галочку согласия, чтобы продолжить.');
        return false;
      }
      return true;
    }

    if (step.type === 'demographics') {
      DEEP_CONFIG.demographics.forEach((field) => {
        const select = document.getElementById(`demo-${field.id}`);
        if (select?.value) session.demographics[field.id] = select.value;
        else delete session.demographics[field.id];
      });
      saveSession(session);
      return true;
    }

    if (step.type === 'question') {
      const val = getQuestionAnswerValue(step.question);
      if (val === undefined) {
        showError('Выберите один из вариантов ответа.');
        return false;
      }
      session.answers[step.question.id] = val;
      saveSession(session);
      return true;
    }

    if (step.type === 'review') {
      const missing = getMissingQuestions(session.answers);
      if (missing.length > 0) {
        showError(`Осталось ${missing.length} ${pluralizeQuestions(missing.length)} без ответа.`);
        return false;
      }
      return true;
    }

    return true;
  }

  function finishSurvey() {
    if (surveyCard) surveyCard.hidden = true;
    if (surveyActions) surveyActions.hidden = true;
    if (surveyProcessing) surveyProcessing.hidden = false;

    requestAnimationFrame(() => {
      const result = buildResult({
        demographics: session.demographics,
        answers: session.answers
      });
      saveResult(result);
      clearSession();
      window.location.href = 'results.html';
    });
  }

  function goNext() {
    if (!validateCurrentStep()) return;

    const step = getActiveStep();

    if (step.type === 'review') {
      finishSurvey();
      return;
    }

    if (session.stepIndex >= TOTAL_STEPS - 1) {
      finishSurvey();
      return;
    }

    session.stepIndex += 1;
    saveSession(session);
    renderStep();
  }

  function goBack() {
    persistCurrentAnswers();
    if (session.stepIndex > 0) {
      session.stepIndex -= 1;
      saveSession(session);
      renderStep();
    }
  }

  /* Делегирование кликов — не теряется при перерисовке соседних шагов */
  contentEl.addEventListener('click', (e) => {
    const likertBtn = e.target.closest('.likert-btn');
    if (likertBtn) {
      e.preventDefault();
      const step = getActiveStep();
      if (step.type !== 'question' || step.question.type !== 'likert') return;
      const val = Number(likertBtn.dataset.value);
      setQuestionAnswer(step.question, val);
      updateLikertUI(step.question, val);
      return;
    }

    const scaleLabel = e.target.closest('.scale-option');
    if (scaleLabel) {
      const radio = scaleLabel.querySelector('input[type="radio"][name="answer"]');
      if (radio && !radio.checked) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  });

  contentEl.addEventListener('change', (e) => {
    const target = e.target;
    if (target.name !== 'answer' || target.type !== 'radio') return;
    const step = getActiveStep();
    if (step.type !== 'question') return;
    setQuestionAnswer(step.question, Number(target.value));
  });

  btnNext.addEventListener('click', (e) => {
    e.preventDefault();
    goNext();
  });

  btnBack.addEventListener('click', (e) => {
    e.preventDefault();
    goBack();
  });

  if (btnSkip) {
    btnSkip.addEventListener('click', (e) => {
      e.preventDefault();
      session.demographics = {};
      saveSession(session);
      session.stepIndex += 1;
      saveSession(session);
      renderStep();
    });
  }

  document.addEventListener('keydown', (e) => {
    const step = getActiveStep();
    const tag = (e.target && e.target.tagName) || '';
    const isTextField = tag === 'TEXTAREA' || tag === 'SELECT';

    if (step.type === 'question' && step.question.type === 'likert' && !isTextField) {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 5) {
        e.preventDefault();
        setQuestionAnswer(step.question, num);
        updateLikertUI(step.question, num);
        return;
      }
    }

    if (e.key !== 'Enter' || e.shiftKey || isTextField) return;

    /* Enter на кнопке шкалы — только выбор, без перехода (переход отдельным Enter) */
    if (e.target.closest('.likert-btn')) return;

    if (step.type === 'question') {
      if (!hasQuestionAnswer(step.question)) return;
      e.preventDefault();
      goNext();
      return;
    }

    if (step.type === 'review') {
      if (getMissingQuestions(session.answers).length > 0) return;
      e.preventDefault();
      goNext();
      return;
    }

    if (!btnNext.disabled) {
      e.preventDefault();
      goNext();
    }
  });

  saveSession(session);
  renderStep();
})();
