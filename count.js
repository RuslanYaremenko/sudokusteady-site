// Счётчик посещений GoatCounter без cookies и чужого кода: шлёт только адрес страницы, её
// заголовок, сайт-источник и нажатие на ссылку App Store. Пока CODE пустой, не шлёт ничего.
(() => {
  const CODE = 'sudokusteady'; // Код аккаунта: xxx из xxx.goatcounter.com.
  if (!CODE || location.hostname !== 'sudokusteady.com' || navigator.webdriver) return;

  function send(data) {
    // rnd — чтобы браузер не взял ответ из кэша.
    const query = new URLSearchParams({ ...data, rnd: Math.random().toString(36).slice(2, 7) });
    fetch(`https://${CODE}.goatcounter.com/count?${query}`, {
      mode: 'no-cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
    }).catch(() => {});
  }
  function visit() {
    // Из источника берём только сайт: полный адрес может содержать лишнее.
    const from = document.referrer ? new URL(document.referrer) : null;
    const outside = from && from.hostname !== location.hostname;
    send({ p: location.pathname, t: document.title, ...(outside && { r: from.origin }) });
  }
  function click(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    if (!e.target.closest('a[href^="https://apps.apple.com/"]')) return;
    send({ p: `app-store-${document.documentElement.lang}`, t: 'App Store', e: 'true' });
  }

  // Страницу, открытую заранее или в фоне, считаем, когда её увидели.
  if (document.visibilityState === 'visible') visit();
  else document.addEventListener('visibilitychange', visit, { once: true });
  addEventListener('click', click);
  addEventListener('auxclick', click);
})();
