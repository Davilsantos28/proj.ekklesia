(() => {
  const logo = new URL('../assets/logo-ekklesia.png', document.currentScript.src).href;
  const overlay = document.createElement('div');
  overlay.className = 'ekklesia-loading';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  const mark = document.createElement('div'); mark.className = 'ekklesia-loading-mark';
  const image = document.createElement('img'); image.src = logo; image.alt = '';
  mark.append(image);
  const label = document.createElement('p'); label.textContent = 'Preparando seu ambiente…';
  overlay.append(mark, label); document.body.append(overlay);
  let fallback;
  const hide = () => { overlay.hidden = true; clearTimeout(fallback); };
  const show = () => { overlay.hidden = false; clearTimeout(fallback); fallback = setTimeout(hide, 15000); };
  const source = document.querySelector('#access-loading, #portal-loading, #leader-loading');
  if (source && !source.hidden) {
    show();
    const observer = new MutationObserver(() => {
      if (source.hidden || /não foi|falha|recarregue para|voltar ao login/i.test(source.textContent)) {
        hide(); observer.disconnect();
      }
    });
    observer.observe(source, {attributes:true, childList:true, subtree:true, characterData:true});
  } else {
    show(); window.addEventListener('load', hide, {once:true});
    if (document.readyState === 'complete') hide();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.download || link.target || link.closest('dialog')) return;
    const url = new URL(link.href, location.href);
    if (url.origin === location.origin && url.pathname !== location.pathname && /\.html$/.test(url.pathname)) show();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) hide(); });
})();
