(function(){
const t = localStorage.getItem('ss_theme') || 'light';
const r = t === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
if(r === 'dark') document.documentElement.setAttribute('data-theme','dark');
})();
function initSidebar() {
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebarOverlay');
const openBtn = document.getElementById('sidebarOpen');
const closeBtn = document.getElementById('sidebarClose');
openBtn?.addEventListener('click', () => {
sidebar?.classList.add('open');
overlay?.classList.add('active');
});
const close = () => {
sidebar?.classList.remove('open');
overlay?.classList.remove('active');
};
closeBtn?.addEventListener('click', close);
overlay?.addEventListener('click', close);
}
function initUserInfo() {
const user = Auth.getUser();
if (!user) return;
document.querySelectorAll('.sidebar-user-name').forEach(el => el.textContent = user.name || 'User');
document.querySelectorAll('.sidebar-user-plan').forEach(el => {
el.textContent = user.plan === 'premium' ? 'Premium' : 'Free Plan';
if (user.plan === 'premium') el.style.color = '#f59e0b';
});
document.querySelectorAll('.sidebar-avatar').forEach(el => {
el.textContent = (user.name || 'U').charAt(0).toUpperCase();
});
const badge = document.getElementById('userIdBadge');
if (badge && user.id) badge.textContent = `ID: ${user.id}`;
if (user.plan === 'premium') {
document.querySelectorAll('.sidebar-upgrade').forEach(el => el.style.display = 'none');
}
}
function initTabs() {
document.querySelectorAll('.tab-btn').forEach(btn => {
btn.addEventListener('click', () => {
const target = btn.dataset.tab;
document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
btn.classList.add('active');
document.getElementById('tab-' + target)?.classList.add('active');
});
});
}
function initGreeting() {
const user = Auth.getUser();
const greetEl = document.getElementById('greeting');
if (!greetEl) return;
const hour = new Date().getHours();
const timeStr = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
greetEl.textContent = `${timeStr}, ${user?.name?.split(' ')[0] || 'there'}`;
}
function initPlanBadge() {
const user = Auth.getUser();
const badge = document.getElementById('planBadge');
if (!badge) return;
if (user?.plan === 'premium') {
badge.textContent = 'Premium';
badge.className = 'badge badge-amber';
} else {
badge.textContent = 'Free';
badge.className = 'badge badge-gray';
}
}
function initUserSearch() {
const searchEl = document.getElementById('userSearch');
if (!searchEl) return;
searchEl.addEventListener('input', () => {
const q = searchEl.value.toLowerCase();
document.querySelectorAll('.user-row').forEach(row => {
const text = row.textContent.toLowerCase();
row.style.display = text.includes(q) ? '' : 'none';
});
});
}
document.querySelectorAll('.logout-btn').forEach(btn => {
btn.addEventListener('click', (e) => {
e.preventDefault();
Auth.logout();
});
});
document.addEventListener('DOMContentLoaded', () => {
Auth.requireAuth();
initSidebar();
initUserInfo();
initTabs();
initGreeting();
initPlanBadge();
initUserSearch();
});
(function(){
const page = window.location.pathname.split('/').pop().replace('.html','');
document.querySelectorAll('.sidebar-link[data-page]').forEach(link => {
if(link.dataset.page === page) link.classList.add('active');
});
})();
document.addEventListener('DOMContentLoaded', () => {
const user = Auth.getUser();
if(!user) return;
if(user.role === 'staff' || user.role === 'admin'){
document.querySelectorAll('#staffPanelLink').forEach(el => el.style.display = 'block');
document.querySelectorAll('#upgradePrompt').forEach(el => el.style.display = 'none');
}
document.querySelectorAll('#userIdBadge').forEach(el => {
if(user.id) el.textContent = 'ID: ' + user.id;
});
});