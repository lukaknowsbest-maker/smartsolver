(function(){
const t = localStorage.getItem('ss_theme') || 'light';
const resolved = t === 'system'
? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
: t;
if(resolved === 'dark') document.documentElement.setAttribute('data-theme','dark');
})();
function handleCookies(accept) {
localStorage.setItem('ss_cookies', accept ? 'accepted' : 'declined');
document.getElementById('cookieBanner')?.classList.add('hidden');
if (accept) {
console.log('[SmartSolve] Analytics cookies accepted.');
}
}
function initCookieBanner() {
const pref = localStorage.getItem('ss_cookies');
if (!pref) {
const banner = document.getElementById('cookieBanner');
if (banner) {
setTimeout(() => banner.style.display = 'flex', 800);
}
} else {
document.getElementById('cookieBanner')?.classList.add('hidden');
}
}
function closeMobile() {
document.getElementById('mobileMenu')?.classList.remove('open');
}
document.getElementById('navToggle')?.addEventListener('click', () => {
document.getElementById('mobileMenu')?.classList.toggle('open');
});
function showToast(msg, duration = 3000) {
const t = document.getElementById('toast');
if (!t) return;
t.textContent = msg;
t.classList.add('show');
setTimeout(() => t.classList.remove('show'), duration);
}
function toggleFaq(btn) {
const item = btn.closest('.faq-item');
const wasOpen = item.classList.contains('open');
document.querySelectorAll('.faq-item').forEach(f => f.classList.remove('open'));
if (!wasOpen) item.classList.add('open');
}
function initReveal() {
const observer = new IntersectionObserver((entries) => {
entries.forEach(e => {
if (e.isIntersecting) {
e.target.classList.add('visible');
observer.unobserve(e.target);
}
});
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
function initHwAnimation() {
const total = 7;
const progressEl = document.getElementById('hwProgress');
const statusEl = document.getElementById('hwStatus');
const progressBar = document.getElementById('hwProgressBar');
if (!progressEl) return;
let current = 0;
let started = false;
const observer = new IntersectionObserver((entries) => {
entries.forEach(e => {
if (e.isIntersecting && !started) {
started = true;
observer.unobserve(e.target);
setTimeout(runAnimation, 800);
}
});
}, { threshold: 0.4, rootMargin: '0px 0px -80px 0px' });
const demo = document.getElementById('hwDemo');
if (demo) observer.observe(demo);
function runAnimation() {
if (current >= total) {
if (statusEl) {
statusEl.textContent = 'Completed ✓';
statusEl.style.color = '#16a34a';
statusEl.style.fontWeight = '700';
}
setTimeout(() => {
current = 0;
for (let i = 1; i <= total; i++) {
const item = document.getElementById('hwItem' + i);
const check = document.getElementById('hwCheck' + i);
const pct = document.getElementById('hwPct' + i);
if (item) { item.style.background = ''; }
if (check) { check.innerHTML = ''; check.style.background = ''; check.style.borderColor = '#1565c0'; }
if (pct) { pct.textContent = '0%'; pct.style.color = '#999'; }
}
if (progressEl) progressEl.textContent = '0 / 5 complete';
if (progressBar) progressBar.style.width = '0%';
if (statusEl) { statusEl.textContent = 'Not started'; statusEl.style.color = '#999'; statusEl.style.fontWeight = '600'; }
setTimeout(runAnimation, 600);
}, 4000);
return;
}
const idx = current + 1;
const item = document.getElementById('hwItem' + idx);
const check = document.getElementById('hwCheck' + idx);
const pct = document.getElementById('hwPct' + idx);
if (statusEl && current === 0) {
statusEl.textContent = 'Solving...';
statusEl.style.color = '#1565c0';
}
let p = 0;
const pctInterval = setInterval(() => {
p += 5;
if (pct) { pct.textContent = p + '%'; pct.style.color = '#1565c0'; }
if (p >= 100) {
clearInterval(pctInterval);
if (item) item.style.background = '#e8f5e9';
if (check) { check.innerHTML = '✓'; check.style.background = '#1565c0'; check.style.borderColor = '#1565c0'; check.style.color = '#fff'; }
if (pct) { pct.textContent = '100%'; pct.style.color = '#16a34a'; }
current++;
if (progressEl) progressEl.textContent = current + ' / ' + total + ' complete';
if (progressBar) progressBar.style.width = (current / total * 100) + '%';
const delay = 500 + Math.random() * 700;
setTimeout(runAnimation, delay);
}
}, 40);
}
}
function animateCounters() {
document.querySelectorAll('.hero-stat .num').forEach(el => {
const text = el.textContent;
const num = parseFloat(text.replace(/[^0-9.]/g, ''));
const suffix = text.replace(/[0-9.]/g, '');
if (isNaN(num)) return;
let start = 0;
const duration = 1200;
const step = (timestamp) => {
if (!start) start = timestamp;
const progress = Math.min((timestamp - start) / duration, 1);
const ease = 1 - Math.pow(1 - progress, 3);
const current = (ease * num).toFixed(num % 1 !== 0 ? 1 : 0);
el.textContent = current + suffix;
if (progress < 1) requestAnimationFrame(step);
};
requestAnimationFrame(step);
});
}
document.addEventListener('DOMContentLoaded', () => {
initCookieBanner();
initReveal();
initHwAnimation();
const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
const obs = new IntersectionObserver((entries) => {
entries.forEach(e => { if (e.isIntersecting) { animateCounters(); obs.unobserve(e.target); } });
}, { threshold: 0.5 });
obs.observe(heroStats);
}
document.querySelectorAll('a[href^="#"]').forEach(a => {
a.addEventListener('click', e => {
const target = document.querySelector(a.getAttribute('href'));
if (target) {
e.preventDefault();
target.scrollIntoView({ behavior: 'smooth', block: 'start' });
closeMobile();
}
});
});
});