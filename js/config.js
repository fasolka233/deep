/**
 * Конфигурация опросника DEEP: демография, вопросы, метрики, пороги CE
 */
const DEEP_CONFIG = {
  STORAGE_KEY: 'deep:lastResult',
  SESSION_KEY: 'deep:surveySession',
  /** Email для формы обратной связи (mailto) — замените перед публикацией */
  CONTACT_EMAIL: 'contact@deep-pulse.app',

  CE_THRESHOLDS: {
    red: 40,
    yellow: 65
  },

  METRIC_LABELS: {
    DFI: 'Deep Focus Index',
    CCR: 'Cross-Context Ratio',
    CSI: 'Communication Sentiment Index',
    PRS: 'Peer Recognition Score',
    VOI: 'Voluntary Overflow Index',
    LVR: 'Learning Velocity Rate',
    NCI: 'Network Centrality Index',
    ARP: 'Attrition Risk Probability'
  },

  METRIC_NAMES_RU: {
    DFI: 'Глубокая концентрация',
    CCR: 'Контекстуальная размытость',
    CSI: 'Тональность коммуникаций',
    PRS: 'Признание коллегами',
    VOI: 'Добровольная активность',
    LVR: 'Скорость обучения',
    NCI: 'Сетевая центральность',
    ARP: 'Риск увольнения'
  },

  BLOCK_LABELS: {
    cognitive: 'Когнитивная вовлечённость',
    emotional: 'Эмоциональная вовлечённость',
    behavioral: 'Поведенческая вовлечённость',
    organizational: 'Организационная связность'
  },

  LENS_LABELS: {
    objective: 'Объективный факт',
    subjective: 'Субъективное восприятие',
    comparative: 'Сравнительная оценка'
  },

  demographics: [
    {
      id: 'industry',
      label: 'Отрасль / сфера деятельности компании',
      type: 'select',
      options: [
        { value: 'it', label: 'IT и технологии' },
        { value: 'finance', label: 'Финансы и банки' },
        { value: 'retail', label: 'Ритейл и e-commerce' },
        { value: 'manufacturing', label: 'Производство' },
        { value: 'consulting', label: 'Консалтинг и услуги' },
        { value: 'education', label: 'Образование' },
        { value: 'healthcare', label: 'Здравоохранение' },
        { value: 'government', label: 'Госсектор' },
        { value: 'other', label: 'Другое' }
      ]
    },
    {
      id: 'companySize',
      label: 'Размер компании',
      type: 'select',
      options: [
        { value: 'micro', label: 'До 15 человек' },
        { value: 'small', label: '16–50 человек' },
        { value: 'medium', label: '51–250 человек' },
        { value: 'large', label: '251–1000 человек' },
        { value: 'enterprise', label: 'Более 1000 человек' }
      ]
    },
    {
      id: 'workFormat',
      label: 'Формат работы',
      type: 'select',
      options: [
        { value: 'office', label: 'Офис' },
        { value: 'hybrid', label: 'Гибрид' },
        { value: 'remote', label: 'Удалённо' }
      ]
    },
    {
      id: 'tenure',
      label: 'Стаж в текущей компании',
      type: 'select',
      options: [
        { value: 'less6', label: 'Менее 6 месяцев' },
        { value: '6to12', label: '6–12 месяцев' },
        { value: '1to3', label: '1–3 года' },
        { value: '3to5', label: '3–5 лет' },
        { value: 'more5', label: 'Более 5 лет' }
      ]
    }
  ],

  questions: [
    {
      id: '1.1',
      metric: 'DFI',
      block: 'cognitive',
      lens: 'objective',
      type: 'numeric',
      reverse: false,
      numericMap: [0, 20, 40, 60, 80, 100],
      text: 'Сколько часов в обычный рабочий день вы можете работать сосредоточенно, без переключений на встречи, чаты, почту и нерабочие сайты?',
      scaleLabels: ['0 часов', '1 час', '2 часа', '3 часа', '4 часа', '5+ часов']
    },
    {
      id: '1.2',
      metric: 'DFI',
      block: 'cognitive',
      lens: 'subjective',
      type: 'likert',
      reverse: false,
      text: 'Как часто за последние две недели у вас были рабочие сессии глубокой концентрации продолжительностью 45 минут и более?',
      scaleLabels: [
        '1 — практически не было',
        '2',
        '3',
        '4',
        '5 — почти каждый день несколько таких сессий'
      ]
    },
    {
      id: '1.3',
      metric: 'DFI',
      block: 'cognitive',
      lens: 'comparative',
      type: 'likert',
      reverse: false,
      text: 'Сравните вашу способность концентрироваться сегодня с тем, как было полгода назад.',
      scaleLabels: [
        '1 — стало значительно хуже',
        '2',
        '3 — без изменений',
        '4',
        '5 — стало значительно лучше'
      ]
    },
    {
      id: '2.1',
      metric: 'CCR',
      block: 'cognitive',
      lens: 'objective',
      type: 'likert',
      reverse: true,
      text: 'Сколько раз за обычный рабочий день вы заглядываете в личные мессенджеры, соцсети или нерабочие сайты?',
      scaleLabels: [
        '1 — менее 5 раз',
        '2 — 5–10',
        '3 — 10–20',
        '4 — 20–40',
        '5 — более 40 раз / постоянно'
      ]
    },
    {
      id: '2.2',
      metric: 'CCR',
      block: 'cognitive',
      lens: 'subjective',
      type: 'likert',
      reverse: true,
      text: 'Бывает ли так, что в течение дня вы теряете нить рабочей задачи из-за множества переключений между разными контекстами?',
      scaleLabels: [
        '1 — никогда',
        '2',
        '3',
        '4',
        '5 — практически каждый день'
      ]
    },
    {
      id: '2.3',
      metric: 'CCR',
      block: 'cognitive',
      lens: 'comparative',
      type: 'likert',
      reverse: true,
      text: 'Стало ли вам сложнее удерживать внимание на одной задаче в последние 2–3 месяца?',
      scaleLabels: [
        '1 — стало значительно легче',
        '2',
        '3 — без изменений',
        '4',
        '5 — стало значительно сложнее'
      ]
    },
    {
      id: '3.1',
      metric: 'CSI',
      block: 'emotional',
      lens: 'objective',
      type: 'likert',
      reverse: false,
      text: 'Когда вы пишете коллегам в рабочих чатах, как часто вы используете позитивные формулировки, благодарности, эмодзи, восклицательные знаки?',
      scaleLabels: [
        '1 — практически никогда, тон сдержанный или негативный',
        '2',
        '3',
        '4',
        '5 — постоянно, тон тёплый и позитивный'
      ]
    },
    {
      id: '3.2',
      metric: 'CSI',
      block: 'emotional',
      lens: 'subjective',
      type: 'likert',
      reverse: false,
      text: 'Когда вы обсуждаете с близкими свою работу за последний месяц, общий тон ваших слов скорее...',
      scaleLabels: [
        '1 — критический, раздражённый',
        '2',
        '3 — нейтральный',
        '4',
        '5 — увлечённый, благодарный'
      ]
    },
    {
      id: '3.3',
      metric: 'CSI',
      block: 'emotional',
      lens: 'comparative',
      type: 'likert',
      reverse: false,
      text: 'Изменилась ли эмоциональная окраска ваших сообщений в рабочих чатах за последние 2–3 месяца?',
      scaleLabels: [
        '1 — стало значительно негативнее',
        '2',
        '3 — не изменилась',
        '4',
        '5 — стало значительно позитивнее'
      ]
    },
    {
      id: '4.1',
      metric: 'PRS',
      block: 'emotional',
      lens: 'objective',
      type: 'likert',
      reverse: false,
      text: 'Сколько раз за последний месяц коллеги публично благодарили вас в чатах, на встречах или в почте?',
      scaleLabels: [
        '1 — ни разу',
        '2 — 1–2 раза',
        '3 — 3–5 раз',
        '4 — 6–10 раз',
        '5 — более 10 раз'
      ]
    },
    {
      id: '4.2',
      metric: 'PRS',
      block: 'emotional',
      lens: 'subjective',
      type: 'likert',
      reverse: false,
      text: 'Насколько вы чувствуете, что ваш вклад в работу замечается и ценится коллегами?',
      scaleLabels: [
        '1 — совсем не замечается',
        '2',
        '3',
        '4',
        '5 — очень высоко ценится'
      ]
    },
    {
      id: '4.3',
      metric: 'PRS',
      block: 'emotional',
      lens: 'comparative',
      type: 'likert',
      reverse: false,
      text: 'Насколько часто к вам обращаются коллеги из других отделов с вопросами, просьбами о помощи или экспертизе?',
      scaleLabels: [
        '1 — практически никогда',
        '2',
        '3',
        '4',
        '5 — постоянно, я один из основных контактов'
      ]
    },
    {
      id: '5.1',
      metric: 'VOI',
      block: 'behavioral',
      lens: 'objective',
      type: 'numeric',
      reverse: false,
      numericMap: [0, 25, 50, 75, 100],
      text: 'Сколько часов в неделю вы тратите на активности вне ваших прямых должностных обязанностей: кросс-функциональные проекты, наставничество, инициативы, профессиональные сообщества?',
      scaleLabels: [
        '1 — ноль часов',
        '2 — менее 1 часа',
        '3 — 1–3 часа',
        '4 — 3–6 часов',
        '5 — более 6 часов в неделю'
      ]
    },
    {
      id: '5.2',
      metric: 'VOI',
      block: 'behavioral',
      lens: 'subjective',
      type: 'likert',
      reverse: false,
      text: 'Насколько часто за последние 3 месяца вы предлагали улучшения в рабочих процессах, новые идеи или брались за задачи, к которым вас никто не обязывал?',
      scaleLabels: [
        '1 — никогда',
        '2',
        '3',
        '4',
        '5 — практически постоянно, это часть моего обычного поведения'
      ]
    },
    {
      id: '5.3',
      metric: 'VOI',
      block: 'behavioral',
      lens: 'comparative',
      type: 'likert',
      reverse: true,
      text: 'Согласны ли вы с утверждением: «Сейчас я делаю ровно то, что прописано в моих обязанностях, не больше и не меньше»?',
      scaleLabels: [
        '1 — категорически не согласен, делаю значительно больше',
        '2',
        '3',
        '4',
        '5 — полностью согласен'
      ]
    },
    {
      id: '6.1',
      metric: 'LVR',
      block: 'behavioral',
      lens: 'objective',
      type: 'numeric',
      reverse: false,
      numericMap: [0, 25, 50, 75, 100],
      text: 'Сколько новых рабочих инструментов, методологий, технологий или навыков вы освоили за последние 6 месяцев?',
      scaleLabels: [
        '1 — ни одного',
        '2 — один',
        '3 — 2–3',
        '4 — 4–5',
        '5 — более 5'
      ]
    },
    {
      id: '6.2',
      metric: 'LVR',
      block: 'behavioral',
      lens: 'subjective',
      type: 'likert',
      reverse: false,
      text: 'Насколько часто за последний квартал вы проходили обучение: курсы, статьи, книги, конференции, разборы с коллегами?',
      scaleLabels: [
        '1 — практически не учился',
        '2',
        '3',
        '4',
        '5 — регулярно, выделяю на это время каждую неделю'
      ]
    },
    {
      id: '6.3',
      metric: 'LVR',
      block: 'behavioral',
      lens: 'comparative',
      type: 'likert',
      reverse: false,
      text: 'Чувствуете ли вы, что развиваетесь профессионально на текущей работе?',
      scaleLabels: [
        '1 — стою на месте или деградирую',
        '2',
        '3 — медленное развитие',
        '4',
        '5 — активно расту, осваиваю новое'
      ]
    },
    {
      id: '7.1',
      metric: 'NCI',
      block: 'organizational',
      lens: 'objective',
      type: 'numeric',
      reverse: false,
      numericMap: [0, 25, 50, 75, 100],
      text: 'С каким примерно количеством коллег вы регулярно общаетесь по рабочим вопросам в течение обычной рабочей недели?',
      scaleLabels: [
        '1 — менее 3',
        '2 — 3–5',
        '3 — 6–10',
        '4 — 11–20',
        '5 — более 20 человек'
      ]
    },
    {
      id: '7.2',
      metric: 'NCI',
      block: 'organizational',
      lens: 'subjective',
      type: 'likert',
      reverse: false,
      text: 'Насколько часто вы оказываетесь в роли «связующего звена» между разными отделами или группами в организации?',
      scaleLabels: [
        '1 — никогда, я работаю в основном внутри своей команды',
        '2',
        '3',
        '4',
        '5 — постоянно, через меня проходят коммуникации между разными группами'
      ]
    },
    {
      id: '7.3',
      metric: 'NCI',
      block: 'organizational',
      lens: 'comparative',
      type: 'likert',
      reverse: true,
      text: 'Бывает ли у вас ощущение, что вы изолированы от ключевых обсуждений и решений в компании?',
      scaleLabels: [
        '1 — никогда, я всегда в курсе важного',
        '2',
        '3',
        '4',
        '5 — постоянно, многое узнаю последним или вовсе не узнаю'
      ]
    },
    {
      id: '8.1',
      metric: 'ARP',
      block: 'organizational',
      lens: 'objective',
      type: 'likert',
      reverse: true,
      text: 'Как часто за последний квартал вы задумывались о смене работы или открывали вакансии на сайтах поиска работы?',
      scaleLabels: [
        '1 — ни разу',
        '2 — пару раз мимолётно',
        '3 — несколько раз в месяц',
        '4 — еженедельно',
        '5 — практически постоянно / провёл собеседования'
      ]
    },
    {
      id: '8.2',
      metric: 'ARP',
      block: 'organizational',
      lens: 'subjective',
      type: 'likert',
      reverse: true,
      text: 'Если бы вам прямо сейчас предложили аналогичную позицию в другой компании с зарплатой выше на 15–20%, какова вероятность, что вы согласитесь?',
      scaleLabels: [
        '1 — нулевая, не уйду',
        '2 — низкая',
        '3 — задумаюсь',
        '4 — скорее уйду',
        '5 — определённо приму предложение'
      ]
    },
    {
      id: '8.3',
      metric: 'ARP',
      block: 'organizational',
      lens: 'comparative',
      type: 'likert',
      reverse: false,
      text: 'Через год, как вы думаете, вы всё ещё будете работать в этой компании?',
      scaleLabels: [
        '1 — точно нет, активно готовлю уход',
        '2 — скорее нет',
        '3 — не знаю',
        '4 — скорее да',
        '5 — точно да, не планирую уходить'
      ]
    }
  ]
};

const SURVEY_BLOCKS = ['cognitive', 'emotional', 'behavioral', 'organizational'];

const SETUP_STEP_COUNT = 3;

/** Шаги wizard: intro → consent → demographics → 24 вопроса → проверка */
function getSurveySteps() {
  const steps = [
    { type: 'intro', phase: 'orient' },
    { type: 'consent', phase: 'consent' },
    { type: 'demographics', phase: 'context' }
  ];
  DEEP_CONFIG.questions.forEach((q) => {
    steps.push({ type: 'question', question: q, phase: 'assess', block: q.block });
  });
  steps.push({ type: 'review', phase: 'assess' });
  return steps;
}

function getFirstQuestionStepIndex() {
  return SURVEY_STEPS.findIndex((s) => s.type === 'question');
}

function getReviewStepIndex() {
  return SURVEY_STEPS.findIndex((s) => s.type === 'review');
}

function getStepIndexForQuestionId(questionId) {
  return SURVEY_STEPS.findIndex(
    (s) => s.type === 'question' && s.question.id === questionId
  );
}

function getMissingQuestions(answers) {
  return DEEP_CONFIG.questions.filter(
    (q) => answers[q.id] === undefined || answers[q.id] === null
  );
}

function getAnsweredCount(answers) {
  return DEEP_CONFIG.questions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== null
  ).length;
}

function findResumeStepIndex(session) {
  if (!session.consent) return 0;
  const missing = getMissingQuestions(session.answers || {});
  if (missing.length === 0) return getReviewStepIndex();
  return getStepIndexForQuestionId(missing[0].id);
}

function getBlockProgress(blockId) {
  const order = [];
  DEEP_CONFIG.questions.forEach((q) => {
    if (!order.includes(q.block)) order.push(q.block);
  });
  const idx = order.indexOf(blockId);
  return {
    current: idx + 1,
    total: order.length,
    name: DEEP_CONFIG.BLOCK_LABELS[blockId] || blockId
  };
}

function getStepPhase(step) {
  return step.phase || 'assess';
}

function getQuestionProgress(stepIndex) {
  const qSteps = SURVEY_STEPS.filter((s) => s.type === 'question');
  const firstQIdx = SURVEY_STEPS.findIndex((s) => s.type === 'question');
  if (stepIndex < firstQIdx) return null;
  const qIndex = stepIndex - firstQIdx;
  return { current: qIndex + 1, total: qSteps.length };
}

function getCurrentBlock(step) {
  if (step.type !== 'question') return null;
  return step.block;
}

const SURVEY_STEPS = getSurveySteps();
const TOTAL_STEPS = SURVEY_STEPS.length;
