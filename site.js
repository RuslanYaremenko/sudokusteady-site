// Слайдер первого экрана и поле, которое можно дорешать. Без библиотек; ничего не сохраняет и не шлёт.
(() => {
  const words = JSON.parse(document.getElementById('words').textContent);
  const stage = document.getElementById('stage');
  const texts = [...stage.querySelectorAll('.copy > div')];
  const phones = [...stage.querySelectorAll('.phone')];
  const keys = [...document.querySelectorAll('#keys button')];
  const toggle = document.getElementById('toggle');
  const reel = document.getElementById('reel');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = texts.length;
  let now = 0;
  let byUser = calm;

  function show(next) {
    now = (next + count) % count;
    texts.forEach((t, i) => t.classList.toggle('on', i === now));
    phones.forEach((p, i) => {
      // Кратчайший путь по кругу: после последнего кадра справа снова первый.
      let d = (i - now + count) % count;
      if (d > count / 2) d -= count;
      p.style.setProperty('--d', d);
      p.style.setProperty('--a', Math.min(Math.abs(d), 2));
      p.toggleAttribute('data-far', Math.abs(d) > 1);
      p.setAttribute('aria-hidden', String(d !== 0));
    });
    keys.forEach((k, i) =>
      i === now ? k.setAttribute('aria-current', 'true') : k.removeAttribute('aria-current'),
    );
    stage.style.setProperty('--stage', texts[now].dataset.color);
  }
  function setPaused(paused) {
    stage.classList.toggle('paused', paused);
    toggle.setAttribute('aria-label', paused ? words.play : words.pause);
  }

  // Время кадра отмеряет заливка клавиши: дошла до края — следующий кадр.
  document.getElementById('keys').addEventListener('animationend', () => show(now + 1));
  keys.forEach((k, i) => k.addEventListener('click', () => show(i)));
  toggle.addEventListener('click', () => {
    byUser = !stage.classList.contains('paused');
    setPaused(byUser);
  });
  new IntersectionObserver(([e]) => setPaused(byUser || !e.isIntersecting), {
    threshold: 0.25,
  }).observe(stage);

  // Список языков закрывается щелчком мимо и клавишей Escape.
  const lang = document.querySelector('.lang');
  addEventListener('click', (e) => lang.contains(e.target) || (lang.open = false));
  lang.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !lang.open) return;
    lang.open = false;
    lang.querySelector('summary').focus();
  });

  let from = null;
  reel.addEventListener('pointerdown', (e) => (from = e.clientX));
  addEventListener('pointerup', (e) => {
    if (from === null) return;
    const dx = e.clientX - from;
    from = null;
    if (Math.abs(dx) > 40) show(now + (dx < 0 ? 1 : -1));
  });
  addEventListener('pointercancel', () => (from = null));
  show(0);

  // Поле.
  const answer =
    '738592614695471832214683795389215467147968523562347981473829156921756348856134279';
  const board = document.getElementById('board');
  const cells = [...board.children];
  const gaps = cells.filter((c) => c.dataset.i);
  const say = document.getElementById('say');
  const start = say.textContent;
  let sel = -1;

  function label(i, value) {
    const text = words.cell
      .replace('{r}', Math.floor(i / 9) + 1)
      .replace('{c}', (i % 9) + 1)
      .replace('{v}', value || words.empty);
    cells[i].setAttribute('aria-label', text);
  }
  function select(i) {
    sel = i;
    cells.forEach((c, k) => {
      const row = Math.floor(k / 9) === Math.floor(i / 9);
      const col = k % 9 === i % 9;
      const box =
        Math.floor(k / 27) === Math.floor(i / 27) &&
        Math.floor((k % 9) / 3) === Math.floor((i % 9) / 3);
      c.classList.toggle('rel', i >= 0 && k !== i && (row || col || box));
      c.classList.toggle('sel', k === i);
    });
  }
  function put(n) {
    if (board.classList.contains('won')) return;
    if (sel < 0) {
      say.textContent = words.first;
      return;
    }
    const cell = cells[sel];
    if (cell.textContent === answer[sel]) return;
    cell.classList.remove('bad');
    void cell.offsetWidth;
    cell.textContent = n;
    label(sel, n);
    if (n !== answer[sel]) {
      cell.classList.add('bad');
      say.textContent = words.wrong.replace('{n}', n);
      return;
    }
    const left = gaps.filter((g) => g.textContent !== answer[g.dataset.i]).length;
    if (left > 0) {
      say.textContent = words.right.replace('{n}', left);
      return;
    }
    select(-1);
    board.classList.add('won');
    say.textContent = `${words.won} `;
    const again = document.createElement('button');
    again.type = 'button';
    again.textContent = words.again;
    again.addEventListener('click', reset);
    say.append(again);
  }
  function reset() {
    board.classList.remove('won');
    gaps.forEach((g) => {
      g.textContent = '';
      g.classList.remove('bad');
      label(Number(g.dataset.i), '');
    });
    say.textContent = start;
    gaps[0].focus();
    select(Number(gaps[0].dataset.i));
  }
  gaps.forEach((g) => g.addEventListener('click', () => select(Number(g.dataset.i))));
  document
    .getElementById('pad')
    .addEventListener('click', (e) => e.target.closest('button') && put(e.target.textContent));
  board.addEventListener('keydown', (e) => {
    if (!/^[1-9]$/.test(e.key) || !document.activeElement.dataset.i) return;
    select(Number(document.activeElement.dataset.i));
    put(e.key);
  });
})();
