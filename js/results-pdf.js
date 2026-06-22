/**
 * Экспорт страницы результатов DEEP в PDF (html2pdf.js)
 */

function downloadResultPdf(exportRoot) {
  if (typeof html2pdf === 'undefined' || !exportRoot) {
    return Promise.reject(new Error('html2pdf недоступен'));
  }

  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10);
  const filename = `deep-result-${dateStr}.pdf`;

  const clone = exportRoot.cloneNode(true);
  clone.classList.add('results-pdf-clone');
  clone.setAttribute('aria-hidden', 'true');
  document.body.appendChild(clone);

  const origCanvas = exportRoot.querySelector('#radar-chart');
  const cloneCanvas = clone.querySelector('#radar-chart');
  if (origCanvas && cloneCanvas && origCanvas.width > 0) {
    cloneCanvas.width = origCanvas.width;
    cloneCanvas.height = origCanvas.height;
    cloneCanvas.getContext('2d').drawImage(origCanvas, 0, 0);
  }

  const opt = {
    margin: [12, 12, 14, 12],
    filename,
    image: { type: 'jpeg', quality: 0.92 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#f7f4ef'
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'], before: '.results-pdf-break' }
  };

  return new Promise((resolve, reject) => {
    html2pdf()
      .set(opt)
      .from(clone)
      .save()
      .then(resolve)
      .catch(reject)
      .finally(() => {
        clone.remove();
      });
  });
}
