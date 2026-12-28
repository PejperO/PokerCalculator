/*
 * Ekran kalkulatora: to, co na Androidzie robią MainActivity.kt i PlayerAdapter.kt (branch main).
 * Same obliczenia są w calc.js.
 */
'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const list = $('players'), nameField = $('name'), rebuyField = $('rebuy-value'), rebuySwitch = $('use-rebuy'), result = $('result');

  let players = [];     // { name, cost (wynik w groszach), rebuy (liczba dokupień) }
  let useRebuy = true;  // Domyślnie używamy rebuy
  let rebuyValue = 50;

  /* ---------- Lista graczy ---------- */

  const ROW = `
    <textarea class="field name" rows="1" enterkeyhint="next" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false"></textarea>
    <input type="text" class="field cost" enterkeyhint="next" autocomplete="off">
    <input type="text" class="field count" inputmode="numeric" enterkeyhint="next" autocomplete="off">`;

  /** Wpisuje dane graczy w pola, jak bind() w PlayerAdapter: wtedy z "30" robi się "30.0". */
  function bind() {
    document.body.classList.toggle('no-rebuy', !useRebuy);
    while (list.children.length < players.length) {
      const row = document.createElement('div');
      row.className = 'player';
      row.innerHTML = ROW;
      list.append(row);
    }
    players.forEach((p, i) => {
      const [name, cost, count] = list.children[i].children;
      setText(name, p.name);
      setText(cost, Calc.toText(p.cost));
      setText(count, String(p.rebuy));
      name.setAttribute('aria-label', `Imię gracza ${i + 1}`);
      cost.setAttribute('aria-label', `Wynik: ${p.name}`);
      count.setAttribute('aria-label', `Rebuy: ${p.name}`);
      // Bez rebuy wyniki bywają ujemne, a klawiatura liczbowa na iPhonie i części telefonów nie ma minusa.
      cost.inputMode = useRebuy ? 'decimal' : 'text';
    });
    save();
  }

  function setText(field, text) {
    field.value = text;
    field.valid = text;
    if (field.matches('.name')) grow(field);
  }

  /** Długie imię zawija się i pole rośnie. Przeglądarki bez field-sizing (starsze Safari, Firefox) potrzebują pomocy. */
  function grow(field) {
    if (CSS.supports('field-sizing', 'content')) return;
    field.rows = 1;
    field.rows = Math.round((field.scrollHeight - 24) / 21); // 24px to marginesy pola, a 21px to jedna linia
  }

  /* ---------- Pisanie w polach ---------- */

  const NUMBER = /^-?\d*[.,]?\d*$/, INTEGER = /^-?\d*$/, DIGITS = /^\d*$/;

  /** Jak inputType na Androidzie: znaki, które nie pasują do pola, w ogóle się nie wpisują. */
  function keepOnly(field, pattern) {
    if (!pattern.test(field.value)) {
      const caret = Math.max(0, field.selectionStart - field.value.length + field.valid.length);
      field.value = field.valid;
      field.setSelectionRange(caret, caret);
    }
    field.valid = field.value;
  }

  /** Pierwszy wpisany znak zastępuje nietknięte "0.0", żeby nie wyszło "0.0150". */
  function replaceZero(field) {
    const typed = field.zero ? field.value.length - field.zero.length : 0;
    if (typed > 0) field.value = field.value.slice(field.selectionStart - typed, field.selectionStart);
  }

  list.addEventListener('focusin', ({ target }) => {
    target.zero = /^0(\.0)?$/.test(target.value) ? target.value : '';
  });

  list.addEventListener('input', (e) => {
    const field = e.target, player = players[[...list.children].indexOf(field.parentNode)];
    if (field.matches('.name')) {
      if (enterTyped(e)) next(field);
      grow(field);
      player.name = field.value.trim() || player.name;
    } else {
      replaceZero(field);
      keepOnly(field, field.matches('.cost') ? NUMBER : INTEGER);
      if (field.value !== field.zero) field.zero = '';
      if (field.matches('.cost')) player.cost = Calc.toGrosze(field.value);
      else player.rebuy = parseInt(field.value, 10) || 0;
    }
    save();
  });

  /** Imię to jedna linia: Enter przechodzi dalej, a wklejone entery zamieniają się w spacje. */
  function enterTyped(e) {
    if (!e.target.value.includes('\n')) return false;
    const enter = /^insert(LineBreak|Paragraph)$/.test(e.inputType);
    e.target.value = e.target.value.replace(/\s*\n\s*/g, enter ? '' : ' ');
    return enter;
  }

  /** "Dalej" na klawiaturze: następna liczba na liście, a po ostatniej klawiatura się chowa. */
  function next(field) {
    const fields = [...list.querySelectorAll('.field')].filter((f) => f.offsetParent);
    const target = fields.slice(fields.indexOf(field) + 1).find((f) => !f.matches('.name'));
    if (!target) { field.blur(); return; }
    target.focus();
    target.setSelectionRange(target.value.length, target.value.length);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || !e.target.matches('.field')) return;
    e.preventDefault();
    if (e.target === nameField) addPlayer();
    else if (e.target === rebuyField) rebuyField.blur();
    else next(e.target);
  });

  /* ---------- Przyciski ---------- */

  function addPlayer() {
    const name = nameField.value.trim();
    if (!name) return;
    players.push({ name, cost: 0, rebuy: 0 });
    nameField.value = '';
    grow(nameField);
    bind();
  }

  $('add').addEventListener('submit', (e) => { e.preventDefault(); addPlayer(); });
  nameField.addEventListener('input', (e) => { if (enterTyped(e)) addPlayer(); else grow(nameField); });

  // Jak na Androidzie: "Dodaj" nie zabiera kursora z pola, więc klawiatura zostaje na kolejne imię.
  $('add').querySelector('.button').addEventListener('mousedown', (e) => e.preventDefault());

  rebuySwitch.addEventListener('change', () => {
    useRebuy = rebuySwitch.checked;
    bind();
  });

  rebuyField.valid = rebuyField.value;
  rebuyField.addEventListener('input', () => {
    keepOnly(rebuyField, DIGITS);
    const value = parseInt(rebuyField.value, 10);
    if (!(value <= 2147483647)) return; // puste pole: zostaje stara wartość
    rebuyValue = value;
    toast(`Ustawiono rebuy na ${rebuyValue}`);
    save();
  });

  $('calculate').addEventListener('click', () => {
    const costs = players.map((p) => p.cost - (useRebuy ? rebuyValue * 100 * (1 + p.rebuy) : 0));
    const message = Calc.checkValues(costs);
    const lines = message ? [message] : Calc.calculateTransfers(players.map((p) => p.name), costs);
    result.textContent = lines.join('\n');
    result.style.color = /brakuje|Nie ma graczy/.test(message || (players.length ? '' : lines[0])) ? '#f00' : message ? '#0f0' : '#fff';
    save();
    if (document.activeElement.matches('.field')) document.activeElement.blur(); // chowa klawiaturę
    result.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  for (const button of document.querySelectorAll('.button')) {
    button.addEventListener('pointerdown', (e) => {
      const box = button.getBoundingClientRect(), wave = document.createElement('i');
      wave.style.left = `${e.clientX - box.left}px`;
      wave.style.top = `${e.clientY - box.top}px`;
      button.append(wave);
      setTimeout(() => wave.remove(), 500);
    });
  }

  /* ---------- Kopiowanie wyniku przytrzymaniem ---------- */

  let hold, start, waiting = false; // waiting: wynik przytrzymany, ale jeszcze nieskopiowany

  function copy() {
    clearTimeout(hold);
    if (!waiting) return;
    navigator.clipboard?.writeText(result.textContent).then(() => {
      if (waiting) toast('Skopiowane do schowka');
      waiting = false;
    }).catch(() => { /* w Safari udaje się dopiero po puszczeniu palca */ });
  }

  document.addEventListener('pointerdown', () => { waiting = false; }, true);
  result.addEventListener('pointerdown', (e) => {
    start = e;
    clearTimeout(hold);
    if (e.button === 0) hold = setTimeout(() => { waiting = true; copy(); }, 500);
  });
  result.addEventListener('pointermove', (e) => { if (Math.hypot(e.x - start?.x, e.y - start?.y) > 10) clearTimeout(hold); });
  result.addEventListener('pointercancel', () => clearTimeout(hold));
  for (const name of ['touchend', 'click']) document.addEventListener(name, copy);
  result.addEventListener('contextmenu', (e) => { if (e.pointerType !== 'mouse') e.preventDefault(); });

  /* ---------- Dymek, jak Toast ---------- */

  let toastTimer;
  function toast(text) {
    const box = $('toast'), view = window.visualViewport;
    box.textContent = text;
    box.style.bottom = `${48 + innerHeight - (view ? view.offsetTop + view.height : innerHeight)}px`; // nad klawiaturą
    box.classList.add('shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('shown'), 2000);
  }

  /* ---------- Karta wyrzucona z pamięci ---------- */

  /*
   * Telefon potrafi usunąć z pamięci stronę, która jest w tle, i wczytać ją od nowa po powrocie. Gracze wtedy zostają.
   * Zwykłe odświeżenie zaczyna od pustej listy, tak jak ponowne uruchomienie aplikacji.
   */
  let closed = false; // strona zamknięta normalnie, a nie wyrzucona z pamięci

  function save() {
    try {
      sessionStorage.setItem('poker', JSON.stringify({ players, useRebuy, rebuyValue, closed, text: result.textContent, color: result.style.color }));
    } catch (e) { /* przeglądarka nie pozwala zapisywać */ }
  }

  function restore() {
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem('poker')); } catch (e) { /* jak wyżej */ }
    const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    if (saved && (!saved.closed || back)) {
      ({ players, useRebuy, rebuyValue } = saved);
      rebuySwitch.checked = useRebuy;
      setText(rebuyField, String(rebuyValue));
      result.textContent = saved.text;
      result.style.color = saved.color;
    }
    bind();
  }

  addEventListener('pagehide', () => { closed = true; save(); });
  addEventListener('pageshow', () => { closed = false; save(); });
  restore();

  /* ---------- Praca bez internetu ---------- */

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* bez internetu nie zadziała, reszta tak */ });
      navigator.serviceWorker.controller?.postMessage('check-for-update');
    });
  }
})();
