(function () {
  'use strict';

  var root = document.querySelector('[data-certificate-widget]');
  if (!root) return;

  var dateElement = root.querySelector('[data-certificate-date]');
  var printButton = root.querySelector('[data-certificate-print]');

  if (dateElement) {
    dateElement.textContent = new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date());
  }

  if (!printButton) return;

  printButton.addEventListener('click', function () {
    var printWindow = window.open('', '_blank', 'width=1100,height=850');

    // Some Brightspace security settings can block a new window. In that case,
    // fall back to printing the current document rather than failing silently.
    if (!printWindow) {
      window.print();
      return;
    }

    var styleLink = document.querySelector('link[data-certificate-styles]');
    var stylesheet = styleLink ? styleLink.href : '';
    var certificateMarkup = root.outerHTML;

    printWindow.document.open();
    printWindow.document.write(
      '<!doctype html><html><head><meta charset="utf-8"><title>Certificate</title>' +
      (stylesheet ? '<link rel="stylesheet" href="' + stylesheet + '">' : '') +
      '</head><body>' + certificateMarkup + '</body></html>'
    );
    printWindow.document.close();
    printWindow.focus();

    printWindow.addEventListener('afterprint', function () {
      printWindow.close();
    }, { once: true });

    window.setTimeout(function () {
      printWindow.print();
    }, 300);
  });
})();
