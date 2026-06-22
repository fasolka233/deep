/**
 * Форма обратной связи (только фронт): mailto + копирование в буфер
 */
(function initContactForm() {
  const AUTHOR_EMAIL = DEEP_CONFIG.CONTACT_EMAIL || 'author@example.com';

  const TOPIC_LABELS = {
    methodology: 'Методика DEEP',
    survey: 'Опрос на сайте',
    team: 'Внедрение в команде',
    other: 'Другое'
  };

  const form = document.getElementById('contact-form');
  if (!form) return;

  const errorEl = document.getElementById('contact-error');
  const successEl = document.getElementById('contact-success');

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = !msg;
    successEl.hidden = true;
  }

  function showSuccess(msg) {
    successEl.textContent = msg;
    successEl.hidden = !msg;
    errorEl.hidden = true;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function buildLetter(data) {
    const topicLabel = TOPIC_LABELS[data.topic] || data.topic;
    const lines = [
      'Обращение с сайта DEEP',
      '',
      data.name ? `Имя: ${data.name}` : null,
      `Email: ${data.email}`,
      `Тема: ${topicLabel}`,
      '',
      data.message
    ].filter(Boolean);
    return lines.join('\n');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError('');
    showSuccess('');

    const name = (form.elements.namedItem('name')?.value || '').trim();
    const email = (form.elements.namedItem('email')?.value || '').trim();
    const topic = form.elements.namedItem('topic')?.value || '';
    const message = (form.elements.namedItem('message')?.value || '').trim();

    if (!email || !isValidEmail(email)) {
      showError('Укажите корректный email для ответа.');
      form.elements.namedItem('email')?.focus();
      return;
    }

    if (!topic) {
      showError('Выберите тему сообщения.');
      form.elements.namedItem('topic')?.focus();
      return;
    }

    if (message.length < 10) {
      showError('Сообщение слишком короткое — минимум 10 символов.');
      form.elements.namedItem('message')?.focus();
      return;
    }

    const topicLabel = TOPIC_LABELS[topic];
    const body = buildLetter({ name, email, topic, message });
    const subject = encodeURIComponent(`DEEP: ${topicLabel}`);
    const bodyEnc = encodeURIComponent(body);
    const mailto = `mailto:${AUTHOR_EMAIL}?subject=${subject}&body=${bodyEnc}`;

    let copied = false;
    try {
      await navigator.clipboard.writeText(
        `Кому: ${AUTHOR_EMAIL}\nТема: DEEP: ${topicLabel}\n\n${body}`
      );
      copied = true;
    } catch {
      /* clipboard недоступен */
    }

    window.location.href = mailto;

    showSuccess(
      copied
        ? 'Открываем почтовый клиент. Текст письма также скопирован в буфер — можно вставить в Telegram или другой мессенджер.'
        : 'Открываем почтовый клиент. Если окно не появилось — проверьте настройки почты на устройстве.'
    );
  });
})();
