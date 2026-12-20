const menuButton=document.querySelector('.menu-toggle');const nav=document.querySelector('.main-nav');menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('open',open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}));
document.getElementById('year').textContent=new Date().getFullYear();
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reducedMotion&&'IntersectionObserver' in window){document.documentElement.classList.add('js-reveal');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px 30px 0px'});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}
const note=document.getElementById('preview-note');document.querySelectorAll('[data-unconfigured]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();note.hidden=false;}));document.getElementById('illustration-link')?.addEventListener('click',e=>{e.preventDefault();document.getElementById('illustration').scrollIntoView({behavior:reducedMotion?'auto':'smooth'});note.hidden=false;});note?.querySelector('button').addEventListener('click',()=>note.hidden=true);

document.querySelectorAll('[data-dialog]').forEach(button => {
  button.addEventListener('click', () => {
    document.getElementById(button.dataset.dialog).showModal();
  });
});
