(function(){
const t = localStorage.getItem('ss_theme') || 'light';
const r = t === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
if (r === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
})();
const _W1 = ['Blue','Red','Dark','Swift','Iron','Gold','Storm','Wild','Sage','Frost','Amber','Neon','Steel','Bright','Sharp','Bold','Silver','Jade','Ruby','Onyx','Cyan','Azure','Coral','Violet','Indigo','Scarlet'];
const _W2 = ['Wolf','Eagle','Fox','Bear','Hawk','Tiger','Falcon','Lynx','Raven','Viper','Lion','Panther','Cobra','Heron','Crow','Owl','Pike','Drake','Kite','Wren','Buck','Stag','Puma','Bison','Crane','Finch'];
function _genId(existing = []) {
let id;
let tries = 0;
do {
const w1 = _W1[Math.floor(Math.random() * _W1.length)];
const w2 = _W2[Math.floor(Math.random() * _W2.length)];
const num = String(Math.floor(Math.random() * 9000) + 1000);
id = `${w1}${w2}${num}`;
tries++;
if (tries > 200) { id = 'User' + Date.now().toString().slice(-8); break; }
} while (existing.includes(id));
return id;
}
const ActivityLog = {
add(staffUser, action, targetName, reason, extra = {}) {
const logs = this.get();
logs.unshift({
id: Date.now(),
staffId: staffUser.id,
staffName: staffUser.name,
action,
targetName,
reason,
...extra,
ts: new Date().toISOString()
});
localStorage.setItem('ss_activity_log', JSON.stringify(logs.slice(0, 500)));
},
get() {
try { return JSON.parse(localStorage.getItem('ss_activity_log') || '[]'); }
catch { return []; }
}
};
const Auth = {
getUser() {
try { return JSON.parse(localStorage.getItem('ss_user')) || null; }
catch { return null; }
},
setUser(user) {
if (user.role === 'staff' || user.role === 'admin') user.plan = 'premium';
localStorage.setItem('ss_user', JSON.stringify(user));
},
clearUser() { localStorage.removeItem('ss_user'); },
isLoggedIn() { return !!this.getUser(); },
requireAuth() {
const user = this.getUser();
if (!user) {
window.location.href = 'login.html?next=' + encodeURIComponent(window.location.pathname);
return;
}
if (user.locked) {
this.clearUser();
window.location.href = 'locked.html';
return;
}
},
requireStaff() {
const user = this.getUser();
if (!user || (user.role !== 'staff' && user.role !== 'admin')) {
window.location.href = 'dashboard.html';
}
},
logout() {
sessionStorage.removeItem('ss_pin_ok');
this.clearUser();
window.location.href = 'login.html';
},
getUsers() {
try { return JSON.parse(localStorage.getItem('ss_users')) || []; }
catch { return []; }
},
saveUsers(users) {
localStorage.setItem('ss_users', JSON.stringify(users));
},
findByEmail(email) {
return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
},
login(email, password) {
const users = this.getUsers();
const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
if (!user) return { ok: false, error: 'No account found with that email.' };
if (user.locked) return { ok: false, error: 'locked', locked: true };
if (user.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' };
if (user.role === 'staff' || user.role === 'admin') user.plan = 'premium';
this.setUser(user);
this._trackDevice(user.id);
this._createSession(user.id);
return { ok: true, user };
},
_trackDevice(userId) {
let deviceId = localStorage.getItem('ss_device_id');
if (!deviceId) {
deviceId = 'dev_' + Math.random().toString(36).substr(2, 12);
localStorage.setItem('ss_device_id', deviceId);
}
const deviceUsers = JSON.parse(localStorage.getItem('ss_device_users') || '[]');
if (!deviceUsers.includes(userId)) {
deviceUsers.push(userId);
localStorage.setItem('ss_device_users', JSON.stringify(deviceUsers));
}
if (deviceUsers.length >= 2) {
const users = this.getUsers();
let changed = false;
deviceUsers.forEach(uid => {
const u = users.find(x => x.id === uid);
if (u && !u.flagged && u.role === 'user') {
u.flagged = true;
u.flagReason = 'Multiple accounts on same device — auto-flagged for review';
changed = true;
}
});
if (changed) this.saveUsers(users);
}
},
_createSession(userId) {
const key = 'ss_sessions_' + userId;
const sessions = JSON.parse(localStorage.getItem(key) || '[]');
const sessionId = 'sess_' + Date.now();
sessionStorage.setItem('ss_session_id', sessionId);
const ua = navigator.userAgent;
const browser = ua.includes('Chrome') && !ua.includes('Edg') ? 'Chrome' :
ua.includes('Firefox') ? 'Firefox' : ua.includes('Safari') && !ua.includes('Chrome') ? 'Safari' :
ua.includes('Edg') ? 'Edge' : 'Browser';
const os = ua.includes('Windows') ? 'Windows' : ua.includes('Mac') ? 'macOS' :
(ua.includes('iPhone') || ua.includes('iPad')) ? 'iOS' : ua.includes('Android') ? 'Android' : 'Unknown';
sessions.forEach(s => { if (s.isCurrent) s.isCurrent = false; });
sessions.unshift({ id: sessionId, browser, os, device: browser+' on '+os, ts: new Date().toISOString(), isCurrent: true, lastSeen: new Date().toISOString() });
localStorage.setItem(key, JSON.stringify(sessions.slice(0, 10)));
},
register(data) {
const users = this.getUsers();
if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase()))
return { ok: false, error: 'An account with this email already exists.' };
if (users.find(u => u.name.toLowerCase() === data.name.toLowerCase()))
return { ok: false, error: 'This display name is already taken. Please choose another.' };
const existingIds = users.map(u => u.id);
const id = _genId(existingIds);
const user = {
id, name: data.name, email: data.email, password: data.password,
plan: 'free', role: data.role || 'user', yearGroup: data.yearGroup,
joined: new Date().toISOString(), locked: false, flagged: false,
flagReason: '', pin: null, avatar: null, referredBy: data.referredBy || null
};
if (data.referredBy) {
const advertisers = JSON.parse(localStorage.getItem('ss_advertisers') || '[]');
const adv = advertisers.find(a => a.code === data.referredBy);
if (adv) { adv.signups = (adv.signups || 0) + 1; localStorage.setItem('ss_advertisers', JSON.stringify(advertisers)); }
}
users.push(user);
this.saveUsers(users);
this.setUser(user);
return { ok: true, user };
},
promoteToStaff(userId, byUser, reason) {
if (!reason) return { ok: false, error: 'A reason is required.' };
const users = this.getUsers();
const idx = users.findIndex(u => u.id === userId);
if (idx < 0) return { ok: false, error: 'User not found.' };
users[idx].role = 'staff';
users[idx].plan = 'premium';
this.saveUsers(users);
if (this.getUser()?.id === userId) this.setUser(users[idx]);
ActivityLog.add(byUser, 'promote_staff', users[idx].name, reason);
return { ok: true };
},
demoteToUser(userId, byUser, reason) {
if (!reason) return { ok: false, error: 'A reason is required.' };
const users = this.getUsers();
const idx = users.findIndex(u => u.id === userId);
if (idx < 0) return { ok: false, error: 'User not found.' };
users[idx].role = 'user';
this.saveUsers(users);
ActivityLog.add(byUser, 'demote_staff', users[idx].name, reason);
return { ok: true };
},
givePremium(userId, byUser, reason) {
if (!reason) return { ok: false, error: 'A reason is required.' };
const users = this.getUsers();
const idx = users.findIndex(u => u.id === userId);
if (idx < 0) return { ok: false, error: 'User not found.' };
users[idx].plan = 'premium';
this.saveUsers(users);
if (this.getUser()?.id === userId) this.setUser(users[idx]);
ActivityLog.add(byUser, 'give_premium', users[idx].name, reason);
return { ok: true };
},
setLocked(userId, locked, reason, byUser) {
if (!reason) return { ok: false, error: 'A reason is required.' };
const users = this.getUsers();
const idx = users.findIndex(u => u.id === userId);
if (idx < 0) return { ok: false, error: 'User not found.' };
users[idx].locked = locked;
if (locked) { users[idx].flagged = true; users[idx].flagReason = reason; }
else { users[idx].locked = false; }
this.saveUsers(users);
if (this.getUser()?.id === userId && locked) this.clearUser();
if (byUser) ActivityLog.add(byUser, locked ? 'lock_account' : 'unlock_account', users[idx].name, reason);
return { ok: true };
},
setPin(pin) {
const user = this.getUser();
if (!user) return;
user.pin = pin;
this.setUser(user);
const users = this.getUsers();
const idx = users.findIndex(u => u.id === user.id);
if (idx >= 0) { users[idx].pin = pin; this.saveUsers(users); }
},
verifyPin(pin) {
const user = this.getUser();
return user && user.pin === pin;
}
};
function checkPasswordStrength(pw) {
let s = 0;
if (pw.length >= 8) s++;
if (pw.length >= 12) s++;
if (/[A-Z]/.test(pw)) s++;
if (/[0-9]/.test(pw)) s++;
if (/[^A-Za-z0-9]/.test(pw)) s++;
return s;
}
function updateStrengthBar(pw, fillEl, textEl) {
const s = checkPasswordStrength(pw);
const cols = ['#ef4444','#ef4444','#f59e0b','#84cc16','#22c55e'];
const labs = ['Very weak','Weak','Fair','Good','Strong'];
if (fillEl) { fillEl.style.width = (s/5*100) + '%'; fillEl.style.background = cols[Math.max(0,s-1)]; }
if (textEl) { textEl.textContent = pw ? labs[Math.max(0,s-1)] : ''; }
}
function showError(msg, elId = 'formError') {
const el = document.getElementById(elId);
if (el) { el.textContent = msg; el.style.display = 'block'; }
}
function hideError(elId = 'formError') {
const el = document.getElementById(elId);
if (el) el.style.display = 'none';
}
function showSuccess(msg, elId = 'formSuccess') {
const el = document.getElementById(elId);
if (el) { el.textContent = msg; el.style.display = 'block'; }
}
function initGoogleOAuth() {
document.querySelectorAll('.google-oauth-btn').forEach(btn => {
btn.addEventListener('click', e => {
e.preventDefault();
alert('Google OAuth requires backend setup. See js/config.js for instructions.');
});
});
}
document.addEventListener('DOMContentLoaded', () => {
initGoogleOAuth();
if (new URLSearchParams(window.location.search).get('locked')) {
showError('Your account has been locked. Contact support@smartsolve.uk.', 'formError');
}
const users = Auth.getUsers();
if (!users.find(u => u.email === 'admin@smartsolve.uk')) {
users.push({
id: 'AdminEagle0001', name: 'Admin', email: 'admin@smartsolve.uk',
password: 'Duke2011!Duke2011!', plan: 'premium', role: 'admin',
joined: new Date().toISOString(), locked: false, flagged: false, flagReason: '', pin: null
});
Auth.saveUsers(users);
}
});