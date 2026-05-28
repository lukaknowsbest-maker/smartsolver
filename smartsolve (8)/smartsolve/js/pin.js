const PIN = {
isVerified() {
return sessionStorage.getItem('ss_pin_ok') === '1';
},
setVerified() {
sessionStorage.setItem('ss_pin_ok', '1');
},
hasPin() {
const user = Auth.getUser();
return user && user.pin && user.pin.length === 6;
},
gate(contentId = 'pinGatedContent') {
const user = Auth.getUser();
if (!user) return;
if (this.isVerified()) return;
const content = document.getElementById(contentId);
if (!content) return;
content.style.filter = 'blur(12px)';
content.style.userSelect = 'none';
content.style.pointerEvents = 'none';
if (!this.hasPin()) {
this._showSetPinModal(content);
} else {
this._showVerifyModal(content);
}
},
_showSetPinModal(content) {
const overlay = document.createElement('div');
overlay.id = 'pinOverlay';
overlay.innerHTML = `
<div style="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center;">
<div style="background:#fff;border-radius:20px;padding:40px;max-width:360px;width:90%;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,.15);">
<div style="width:56px;height:56px;background:#0d0d0d;border-radius:14px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;">
<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
</div>
<h3 style="font-family:Outfit,sans-serif;font-size:1.3rem;font-weight:700;margin:0 0 8px;">Set a PIN</h3>
<p style="font-size:.85rem;color:#767676;margin:0 0 24px;line-height:1.6;">Your linked accounts are sensitive. Set a 6-digit PIN to protect them.</p>
<div style="display:flex;gap:8px;justify-content:center;margin-bottom:16px;" id="pinSetInputs">
${[1,2,3,4,5,6].map(i=>`<input id="pinS${i}" type="tel" maxlength="1" inputmode="numeric" autocomplete="off" name="pin_set_${Math.random()}" style="width:44px;height:52px;text-align:center;font-size:1.4rem;font-weight:700;border:2px solid #e8e8e8;border-radius:10px;font-family:Outfit,sans-serif;outline:none;" oninput="PIN._handleInput(event,this,'pinS${i+1}')" onkeydown="PIN._prevInput(event,this,'pinS${i-1}')"/>`).join('')}
</div>
<p style="font-size:.75rem;color:#bbb;margin-bottom:20px;">6 digits only — letters not allowed</p>
<button onclick="PIN._confirmSetPin()" style="width:100%;padding:13px;background:#0d0d0d;color:#fff;border:none;border-radius:10px;font-family:Manrope,sans-serif;font-size:.9rem;font-weight:700;cursor:pointer;">Set PIN &amp; Continue</button>
<p style="font-size:.75rem;color:#aaa;margin-top:12px;">You can change this anytime in Settings → Security</p>
</div>
</div>`;
document.body.appendChild(overlay);
setTimeout(() => {
[1,2,3,4,5,6].forEach(i => { const el = document.getElementById('pinS'+i); if(el) el.value=''; });
document.getElementById('pinS1')?.focus();
}, 150);
},
_showVerifyModal(content) {
const overlay = document.createElement('div');
overlay.id = 'pinOverlay';
overlay.innerHTML = `
<div style="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:center;justify-content:center;">
<div style="background:#fff;border-radius:20px;padding:40px;max-width:360px;width:90%;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,.15);">
<div style="width:56px;height:56px;background:#0d0d0d;border-radius:14px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;">
<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
</div>
<h3 style="font-family:Outfit,sans-serif;font-size:1.3rem;font-weight:700;margin:0 0 8px;">Enter your PIN</h3>
<p style="font-size:.85rem;color:#767676;margin:0 0 24px;">Your linked accounts are PIN-protected.</p>
<div style="display:flex;gap:8px;justify-content:center;margin-bottom:8px;" id="pinVerifyInputs">
${[1,2,3,4,5,6].map(i=>`<input id="pinV${i}" type="tel" maxlength="1" inputmode="numeric" autocomplete="off" name="pin_verify_${Math.random()}" style="width:44px;height:52px;text-align:center;font-size:1.4rem;font-weight:700;border:2px solid #e8e8e8;border-radius:10px;font-family:Outfit,sans-serif;outline:none;" oninput="PIN._handleInput(event,this,'pinV${i+1}')" onkeydown="PIN._prevInput(event,this,'pinV${i-1}')"/>`).join('')}
</div>
<div id="pinErr" style="color:#dc2626;font-size:.8rem;min-height:20px;margin-bottom:12px;"></div>
<button onclick="PIN._confirmVerifyPin()" style="width:100%;padding:13px;background:#0d0d0d;color:#fff;border:none;border-radius:10px;font-family:Manrope,sans-serif;font-size:.9rem;font-weight:700;cursor:pointer;">Unlock</button>
<div style="margin-top:14px;"><a href="settings.html#security" style="font-size:.78rem;color:#aaa;text-decoration:none;">Forgot PIN? Change in Settings</a></div>
</div>
</div>`;
document.body.appendChild(overlay);
setTimeout(() => {
[1,2,3,4,5,6].forEach(i => { const el = document.getElementById('pinV'+i); if(el) el.value=''; });
document.getElementById('pinV1')?.focus();
}, 150);
},
_handleInput(e, el, nextId) {
el.value = el.value.replace(/[^0-9]/g, '').slice(-1);
if (el.value && nextId) document.getElementById(nextId)?.focus();
},
_nextInput(el, nextId) {
el.value = el.value.replace(/[^0-9]/g, '').slice(-1);
if (el.value && nextId) document.getElementById(nextId)?.focus();
},
_prevInput(e, el, prevId) {
if (e.key === 'Backspace' && !el.value && prevId) document.getElementById(prevId)?.focus();
if (e.key === 'Enter') {
if (el.id.startsWith('pinS')) this._confirmSetPin();
if (el.id.startsWith('pinV')) this._confirmVerifyPin();
}
},
_getInputs(prefix, count = 6) {
return Array.from({length: count}, (_, i) => document.getElementById(`${prefix}${i+1}`)?.value || '').join('');
},
_confirmSetPin() {
const pin = this._getInputs('pinS');
if (pin.length < 6 || !/^\d{6}$/.test(pin)) {
alert('Please enter exactly 6 digits.'); return;
}
Auth.setPin(pin);
this.setVerified();
document.getElementById('pinOverlay')?.remove();
const content = document.getElementById('pinGatedContent');
if (content) { content.style.filter = ''; content.style.userSelect = ''; content.style.pointerEvents = ''; }
},
_confirmVerifyPin() {
const pin = this._getInputs('pinV');
if (Auth.verifyPin(pin)) {
this.setVerified();
document.getElementById('pinOverlay')?.remove();
const content = document.getElementById('pinGatedContent');
if (content) { content.style.filter = ''; content.style.userSelect = ''; content.style.pointerEvents = ''; }
} else {
const err = document.getElementById('pinErr');
if (err) err.textContent = 'Incorrect PIN. Try again.';
[1,2,3,4,5,6].forEach(i => {
const el = document.getElementById(`pinV${i}`);
if (el) { el.value = ''; el.style.borderColor = '#dc2626'; setTimeout(()=>el.style.borderColor='', 1000); }
});
document.getElementById('pinV1')?.focus();
}
}
};