// Without JavaScript the three price lists remain visible in document order.
const choices = document.querySelector('.choices');
const tabs = [...choices.querySelectorAll('button')];
function selectTab(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
  });
}
tabs.forEach((tab, i) => {
  const panel = document.getElementById(tab.getAttribute('aria-controls'));
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  tab.setAttribute('role', 'tab');
  tab.addEventListener('click', () => selectTab(i));
  tab.addEventListener('keydown', e => {
    const next = {ArrowRight:(i+1)%tabs.length, ArrowLeft:(i+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[e.key];
    if (typeof next !== 'number') return;
    e.preventDefault();
    selectTab(next);
    tabs[next].focus();
  });
});
choices.setAttribute('role', 'tablist');
selectTab(0);
choices.hidden = false;
