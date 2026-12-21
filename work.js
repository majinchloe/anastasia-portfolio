(() => {
  const filters = document.querySelector('.filters');
  const buttons = [...filters.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('[data-view]')];
  function update() {
    const key = location.hash.slice(1);
    const active = buttons.find(b => b.dataset.filter === key) || buttons[0];
    buttons.forEach(b => b.setAttribute('aria-pressed', b === active));
    const category = active.dataset.filter;
    cards.forEach(card => {
      card.hidden = category !== 'all' && !card.dataset.tags.split(' ').includes(category);
    });
    document.querySelector('#count').textContent = cards.filter(c => !c.hidden).length + ' projects';
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    const key = b.dataset.filter;
    if (b.getAttribute('aria-pressed') === 'true') return;
    history.pushState(null, '', '#' + key);
    update();
  }));
  window.addEventListener('popstate', update);
  window.addEventListener('hashchange', update);
  update();
  filters.hidden = false;
  cards.forEach(card => {
    const dialog = document.getElementById('view-' + card.dataset.view);
    if (!dialog?.showModal) return;
    card.setAttribute('aria-haspopup','dialog');
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
})();
