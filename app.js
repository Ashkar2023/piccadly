const header = document.querySelector('#site-header');

const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const tabs = [...document.querySelectorAll('[role="tab"]')];

function formatCount(value) {
  return String(value).padStart(2, '0');
}

function showSlide(panel, index) {
  const slides = [...panel.querySelectorAll('.menu-slide')];
  const safeIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => slide.classList.toggle('is-active', slideIndex === safeIndex));
  panel.dataset.index = String(safeIndex);
  panel.querySelector('.carousel-counter').textContent = `${formatCount(safeIndex + 1)} / ${formatCount(slides.length)}`;
  panel.querySelectorAll('.carousel-button').forEach((button) => { button.disabled = slides.length < 2; });
}

function activateTab(activeTab) {
  tabs.forEach((tab) => {
    const active = tab === activeTab;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    const panel = document.querySelector(`#${tab.getAttribute('aria-controls')}`);
    panel.hidden = !active;
    if (active) showSlide(panel, Number(panel.dataset.index || 0));
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    activateTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
});

document.querySelectorAll('.menu-panel').forEach((panel) => {
  panel.dataset.index = '0';
  panel.querySelector('.carousel-prev').addEventListener('click', () => showSlide(panel, Number(panel.dataset.index) - 1));
  panel.querySelector('.carousel-next').addEventListener('click', () => showSlide(panel, Number(panel.dataset.index) + 1));
  showSlide(panel, 0);
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reveals = document.querySelectorAll('.reveal');

if (!reduceMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in-view');
    observer.unobserve(entry.target);
  }), { threshold: 0.12 });
  reveals.forEach((element) => observer.observe(element));
} else {
  reveals.forEach((element) => element.classList.add('in-view'));
}

if (!reduceMotion) {
  const art = document.querySelector('.hero-art');
  const floats = [...document.querySelectorAll('.hero-art .float')];
  art.addEventListener('pointermove', (event) => {
    const bounds = art.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    floats.forEach((item, index) => {
      const depth = 5 + index * 4;
      item.style.translate = `${x * depth}px ${y * depth}px`;
    });
  });
  art.addEventListener('pointerleave', () => floats.forEach((item) => { item.style.translate = ''; }));
}

document.querySelector('#year').textContent = new Date().getFullYear();
