const SS_Notify = {
permission: 'default',
_audio: null,
async init() {
if ('Notification' in window && Notification.permission === 'default') {
setTimeout(() => this._showPermissionBanner(), 2000);
}
this.permission = Notification.permission;
this._initSound();
this._poll();
setInterval(() => this._poll(), 30000);
},
_initSound() {
try {
const AudioContext = window.AudioContext || window.webkitAudioContext;
if (!AudioContext) return;
this._audioCtx = new AudioContext();
} catch(e) {}
},
_playPing() {
try {
if (!this._audioCtx) return;
if (this._audioCtx.state === 'suspended') {
this._audioCtx.resume();
}
const oscillator = this._audioCtx.createOscillator();
const gainNode = this._audioCtx.createGain();
oscillator.connect(gainNode);
gainNode.connect(this._audioCtx.destination);
oscillator.frequency.setValueAtTime(880, this._audioCtx.currentTime);
oscillator.frequency.exponentialRampToValueAtTime(660, this._audioCtx.currentTime + 0.1);
gainNode.gain.setValueAtTime(0.3, this._audioCtx.currentTime);
gainNode.gain.exponentialRampToValueAtTime(0.001, this._audioCtx.currentTime + 0.5);
oscillator.start(this._audioCtx.currentTime);
oscillator.stop(this._audioCtx.currentTime + 0.5);
} catch(e) {}
},
_showPermissionBanner() {
if (Notification.permission !== 'default') return;
const banner = document.createElement('div');
banner.id = 'notifPermBanner';
banner.style.cssText = 'position:fixed;bottom:20px;left:20px;z-index:99990;background:#0d0d0d;color:#fff;border-radius:14px;padding:16px 20px;max-width:320px;box-shadow:0 8px 32px rgba(0,0,0,.25);font-family:Manrope,sans-serif;';
banner.innerHTML = `
<div style="font-size:.82rem;font-weight:700;margin-bottom:6px;">🔔 Enable notifications</div>
<div style="font-size:.78rem;color:rgba(255,255,255,.65);margin-bottom:14px;line-height:1.5;">Get notified when solves complete and when there are important updates.</div>
<div style="display:flex;gap:8px;">
<button onclick="SS_Notify.requestPermission()" style="flex:1;padding:8px;background:#fff;color:#0d0d0d;border:none;border-radius:8px;font-family:Manrope,sans-serif;font-size:.8rem;font-weight:700;cursor:pointer;">Enable</button>
<button onclick="document.getElementById('notifPermBanner')?.remove()" style="padding:8px 12px;background:transparent;color:rgba(255,255,255,.5);border:1px solid rgba(255,255,255,.15);border-radius:8px;font-family:Manrope,sans-serif;font-size:.8rem;cursor:pointer;">Not now</button>
</div>`;
document.body.appendChild(banner);
},
async requestPermission() {
document.getElementById('notifPermBanner')?.remove();
if (!('Notification' in window)) return;
const perm = await Notification.requestPermission();
this.permission = perm;
if (perm === 'granted') {
this.show('SmartSolve', 'Notifications enabled! You\'ll be notified when solves complete.', '✅');
}
},
show(title, body, icon = '📬', options = {}) {
this._showToast(title, body, icon, options.type || 'info');
if (Notification.permission === 'granted' && document.hidden) {
try {
const n = new Notification(title, {
body,
icon: '/favicon.ico',
badge: '/favicon.ico',
...options
});
setTimeout(() => n.close(), 5000);
} catch(e) {}
}
this._playPing();
this._store(title, body, icon);
},
_showToast(title, body, icon, type = 'info') {
const colours = { info:'#0d0d0d', success:'#16a34a', warning:'#d97706', error:'#dc2626' };
const bg = colours[type] || colours.info;
const toast = document.createElement('div');
toast.className = 'ss-toast';
toast.style.cssText = `position:fixed;bottom:20px;right:20px;z-index:99995;background:${bg};color:#fff;border-radius:14px;padding:14px 18px;max-width:320px;box-shadow:0 8px 32px rgba(0,0,0,.2);font-family:Manrope,sans-serif;display:flex;gap:12px;align-items:flex-start;cursor:pointer;transform:translateY(80px);opacity:0;transition:transform .3s ease,opacity .3s ease;`;
toast.innerHTML = `
<span style="font-size:1.2rem;line-height:1;flex-shrink:0">${icon}</span>
<div style="flex:1;">
<div style="font-size:.83rem;font-weight:700;margin-bottom:2px;">${title}</div>
<div style="font-size:.78rem;opacity:.8;line-height:1.4;">${body}</div>
</div>
<button onclick="this.closest('.ss-toast').remove()" style="background:none;border:none;color:rgba(255,255,255,.5);cursor:pointer;font-size:16px;padding:0;line-height:1;flex-shrink:0;margin-top:-2px;">×</button>`;
document.body.appendChild(toast);
toast.addEventListener('click', () => toast.remove());
requestAnimationFrame(() => {
requestAnimationFrame(() => {
toast.style.transform = 'translateY(0)';
toast.style.opacity = '1';
});
});
const existing = document.querySelectorAll('.ss-toast');
if (existing.length > 1) {
let offset = 20;
Array.from(existing).reverse().forEach((t, i) => {
t.style.bottom = (offset) + 'px';
offset += t.offsetHeight + 10;
});
}
setTimeout(() => {
toast.style.opacity = '0';
toast.style.transform = 'translateY(20px)';
setTimeout(() => toast.remove(), 300);
}, 5000);
},
_store(title, body, icon) {
try {
const u = Auth.getUser();
if (!u) return;
const key = 'ss_notifs_' + u.id;
const notifs = JSON.parse(localStorage.getItem(key) || '[]');
notifs.unshift({ title, body, icon, ts: new Date().toISOString(), read: false });
localStorage.setItem(key, JSON.stringify(notifs.slice(0, 50)));
} catch(e) {}
},
_poll() {
try {
const u = Auth.getUser();
if (!u) return;
const alert = JSON.parse(localStorage.getItem('ss_site_alert') || 'null');
const lastAlertSeen = localStorage.getItem('ss_last_alert_' + u.id);
if (alert && alert.ts && alert.ts !== lastAlertSeen) {
localStorage.setItem('ss_last_alert_' + u.id, alert.ts);
this.show('SmartSolve Alert', alert.msg, '⚠️', { type: 'warning' });
}
if (u.role === 'staff' || u.role === 'admin') {
const anns = JSON.parse(localStorage.getItem('ss_announcements') || '[]');
const lastSeen = parseInt(localStorage.getItem('ss_ann_seen_' + u.id) || '0');
const newAnns = anns.filter(a => new Date(a.ts).getTime() > lastSeen);
if (newAnns.length && lastSeen > 0) {
localStorage.setItem('ss_ann_seen_' + u.id, Date.now().toString());
this.show('Staff Announcement', newAnns[0].message, '📢', { type: 'info' });
} else if (!lastSeen) {
localStorage.setItem('ss_ann_seen_' + u.id, Date.now().toString());
}
}
} catch(e) {}
},
getUnread() {
try {
const u = Auth.getUser();
if (!u) return 0;
const notifs = JSON.parse(localStorage.getItem('ss_notifs_' + u.id) || '[]');
return notifs.filter(n => !n.read).length;
} catch(e) { return 0; }
}
};
document.addEventListener('DOMContentLoaded', () => {
const user = Auth?.getUser();
if (user) {
SS_Notify.init();
document.addEventListener('click', () => {
if (SS_Notify._audioCtx?.state === 'suspended') {
SS_Notify._audioCtx.resume();
}
}, { once: true });
}
});