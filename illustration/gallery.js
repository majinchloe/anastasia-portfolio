(() => {
  const modal = document.querySelector('.viewer');
  let current, index;
  function display(step) {
    const choices = current.querySelectorAll('.steps button');
    index = (step + choices.length) % choices.length;
    const choice = choices[index];
    const label = choice.title;
    const title = current.querySelector('h2').textContent;
    const frame = current.querySelector('.frame');
    choices.forEach(b => b.setAttribute('aria-pressed', b === choice));
    current.querySelector('.stage').textContent = label;
    frame.setAttribute('aria-label', 'Enlarge ' + title + ', ' + label);
    for (const img of [frame.querySelector('img'),modal.querySelector('img')]) {
      img.src = choice.querySelector('img').src;
      img.alt = label + ' — ' + current.dataset.description;
    }
    modal.querySelector('strong').textContent = title + ' · ' + label;
  }
  document.querySelectorAll('.piece').forEach(piece => {
    piece.querySelectorAll('.steps button').forEach((button,i) => {
      button.onclick = () => {current = piece; display(i)};
    });
    piece.querySelector('.frame').onclick = () => {
      current = piece;
      display([...piece.querySelectorAll('.steps button')].findIndex(b => b.getAttribute('aria-pressed') === 'true'));
      modal.showModal();
    };
  });
  modal.querySelector('[data-prev]').onclick = () => display(index - 1);
  modal.querySelector('[data-next]').onclick = () => display(index + 1);
  modal.onkeydown = e => {
    if (e.key === 'ArrowLeft') display(index - 1);
    if (e.key === 'ArrowRight') display(index + 1);
  };
})();
