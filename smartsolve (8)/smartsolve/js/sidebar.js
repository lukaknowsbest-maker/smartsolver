(function(){
const t = localStorage.getItem('ss_theme') || 'light';
const r = t === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
if (r === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
})();
const LOGO_SVG = `<svg width="22" height="22" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M36 8H16C11 8 8 11 8 16C8 21 11 24 16 24H30C35 24 38 27 38 32C38 37 35 40 30 40H10" stroke="white" stroke-width="5" stroke-linecap="square" stroke-linejoin="miter"/>
<line x1="10" y1="43" x2="8" y2="48" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
<line x1="17" y1="43" x2="15" y2="48" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
<line x1="24" y1="43" x2="22" y2="47" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;
function buildSidebar() {
const user = null; 
return `
<div class="sidebar-header">
<a href="dashboard.html" class="sidebar-brand">
<div class="brand-icon">${LOGO_SVG}</div>
SmartSolve
</a>
</div>
<div class="sidebar-section-label">Main</div>
<ul class="sidebar-nav">
<li><a href="dashboard.html" class="sidebar-link" data-page="dashboard"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/></svg>Dashboard</a></li>
</ul>
<div class="sidebar-section-label">Workspace</div>
<ul class="sidebar-nav">
<li><a href="homework.html" class="sidebar-link" data-page="homework"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"/></svg>Homework</a></li>
<li><a href="logins.html" class="sidebar-link" data-page="logins"><svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"/></svg>Linked Accounts</a></li>
<li><a href="history.html" class="sidebar-link" data-page="history"><svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/></svg>History</a></li>
<li><a href="ai-image.html" class="sidebar-link" data-page="ai-image"><svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd"/></svg>AI Solver</a></li>
</ul>
<div class="sidebar-section-label">General</div>
<ul class="sidebar-nav">
<li><a href="settings.html" class="sidebar-link" data-page="settings"><svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd"/></svg>Settings</a></li>
<li><a href="plan.html" class="sidebar-link" data-page="plan"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>Plan &amp; Billing</a></li>
<li><a href="contact.html" class="sidebar-link" data-page="contact"><svg viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>Support</a></li>
<li><a href="#" class="sidebar-link logout-btn"><svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"/></svg>Log out</a></li>
</ul>
<div class="sidebar-footer">
<div class="sidebar-upgrade" id="upgradePrompt">
<h5>Unlock Premium</h5>
<p>4x solves · Dedicated API · Better results</p>
<a href="plan.html" class="btn">Upgrade — £4.99 forever</a>
</div>
<div id="staffPanelLink" style="display:none;padding:0 0 6px;">
<a href="staff.html" style="display:flex;align-items:center;gap:8px;background:#fee2e2;color:#dc2626;padding:8px 12px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;">
<svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13"><path fill-rule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
Staff Panel
</a>
</div>
<div class="sidebar-user" onclick="window.location.href='settings.html'" style="cursor:pointer;">
<div class="sidebar-avatar" id="sb-avatar"></div>
<div class="sidebar-user-info">
<div class="sidebar-user-name" id="sb-name">Loading...</div>
<div class="sidebar-user-plan" id="sb-plan">Free Plan</div>
</div>
</div>
<div id="sb-userid" style="font-size:10px;color:var(--text-muted);padding:3px 14px 6px;font-family:monospace;"></div>
</div>`;
}
document.addEventListener('DOMContentLoaded', () => {
const shutdown = JSON.parse(localStorage.getItem('ss_shutdown') || 'null');
const user = Auth ? Auth.getUser() : null;
if (shutdown && shutdown.active) {
const isStaff = user && (user.role === 'staff' || user.role === 'admin');
if (!isStaff && !window.location.pathname.includes('maintenance.html') && !window.location.pathname.includes('staff.html')) {
window.location.href = 'maintenance.html';
return;
}
}
const sidebar = document.getElementById('sidebar');
if (sidebar) {
sidebar.innerHTML = buildSidebar();
const page = window.location.pathname.split('/').pop().replace('.html', '') || 'dashboard';
sidebar.querySelectorAll('.sidebar-link[data-page]').forEach(link => {
link.classList.toggle('active', link.dataset.page === page);
});
sidebar.querySelectorAll('.logout-btn').forEach(btn => {
btn.addEventListener('click', e => { e.preventDefault(); Auth.logout(); });
});
if (user) {
const av = document.getElementById('sb-avatar');
if (av) {
if (user.avatar) {
av.style.backgroundImage = `url(${user.avatar})`;
av.style.backgroundSize = 'cover';
av.style.backgroundPosition = 'center';
av.textContent = '';
} else {
av.textContent = (user.name || 'U').charAt(0).toUpperCase();
}
}
const nameEl = document.getElementById('sb-name');
const planEl = document.getElementById('sb-plan');
const idEl = document.getElementById('sb-userid');
if (nameEl) nameEl.textContent = user.name || 'User';
if (planEl) {
planEl.textContent = user.plan === 'premium' ? 'Premium' : 'Free Plan';
if (user.plan === 'premium') planEl.style.color = '#d97706';
}
if (idEl && user.id) idEl.textContent = 'ID: ' + user.id;
if (user.role === 'staff' || user.role === 'admin') {
const sl = document.getElementById('staffPanelLink');
if (sl) sl.style.display = 'block';
const up = document.getElementById('upgradePrompt');
if (up) up.style.display = 'none';
}
if (user.plan === 'premium') {
const up = document.getElementById('upgradePrompt');
if (up) up.style.display = 'none';
}
}
}
const openBtn = document.getElementById('sidebarOpen');
const closeOverlay = document.getElementById('sidebarOverlay');
const sidebarEl = document.getElementById('sidebar');
openBtn?.addEventListener('click', () => { sidebarEl?.classList.add('open'); closeOverlay?.classList.add('active'); });
const close = () => { sidebarEl?.classList.remove('open'); closeOverlay?.classList.remove('active'); };
closeOverlay?.addEventListener('click', close);
});