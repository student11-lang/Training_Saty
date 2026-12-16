/* Сторінка «Розклад занять»: завантаження data/rozklad.json, фільтри, пошук, лічильник. */
(function () {
  var moduleSel = document.getElementById('f-module');
  var formatSel = document.getElementById('f-format');
  var searchInp = document.getElementById('f-search');
  var list = document.getElementById('lessons');
  var counter = document.getElementById('counter');
  var empty = document.getElementById('empty');
  var resetBtn = document.getElementById('reset-btn');
  var form = document.getElementById('filters');

  var lessons = [];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* "2027-01-12" → "12.01.2027" */
  function formatDate(iso) {
    var p = iso.split('-');
    return p[2] + '.' + p[1] + '.' + p[0];
  }

  function render() {
    var mod = moduleSel.value;
    var fmt = formatSel.value;
    var q = searchInp.value.trim().toLowerCase();

    var shown = lessons.filter(function (l) {
      if (mod !== 'all' && String(l.module) !== mod) return false;
      if (fmt !== 'all' && l.format !== fmt) return false;
      if (q && l.title.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    list.textContent = '';
    shown.forEach(function (l) {
      var li = el('li', 'sched-item');

      var when = el('p', 'sched-when');
      var d = el('time', 'd', formatDate(l.date));
      d.dateTime = l.date + 'T' + l.time;
      when.appendChild(d);
      when.appendChild(el('span', 't', l.time));
      li.appendChild(when);

      var body = el('div', 'sched-body');
      body.appendChild(el('h3', 'sched-title', l.title));
      var meta = el('p', 'sched-meta');
      meta.appendChild(el('span', null, 'Модуль ' + l.module));
      meta.appendChild(el('span', null, 'Формат: ' + l.format));
      body.appendChild(meta);
      li.appendChild(body);

      list.appendChild(li);
    });

    counter.textContent = 'Знайдено занять: ' + shown.length;
    empty.hidden = shown.length > 0;
  }

  function reset() {
    form.reset();
    render();
    moduleSel.focus();
  }

  moduleSel.addEventListener('change', render);
  formatSel.addEventListener('change', render);
  searchInp.addEventListener('input', render);
  resetBtn.addEventListener('click', reset);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  fetch('data/rozklad.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) { lessons = data; render(); })
    .catch(function () { document.getElementById('load-error').hidden = false; });
})();
