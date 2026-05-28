(function(){
try {
const sd = JSON.parse(localStorage.getItem('ss_shutdown') || 'null');
if (sd && sd.active) {
const u = JSON.parse(localStorage.getItem('ss_user') || 'null');
const isStaff = u && (u.role === 'staff' || u.role === 'admin');
const isMaintenance = window.location.pathname.includes('maintenance.html');
const isStaffPage = window.location.pathname.includes('staff.html');
if (!isStaff && !isMaintenance && !isStaffPage) {
window.location.replace('maintenance.html');
}
}
} catch(e) {}
})();
(function(){
function showSiteAlert(){
var a = null;
try { a = JSON.parse(localStorage.getItem('ss_site_alert')||'null'); } catch(e){}
if(!a || !a.msg) return;
var colors = {
warning: {bg:'#fffbeb', border:'#fde68a', text:'#92400e', icon:'⚠️'},
outage: {bg:'#fef2f2', border:'#fca5a5', text:'#7f1d1d', icon:'🔴'},
maintenance: {bg:'#eff6ff', border:'#bfdbfe', text:'#1e3a5f', icon:'🔧'},
info: {bg:'#f9f9f9', border:'#e8e8e8', text:'#374151', icon:'ℹ️'}
};
var c = colors[a.type] || colors.info;
var banner = document.createElement('div');
banner.id = 'siteAlertBanner';
banner.style.cssText = [
'position:fixed','top:0','left:0','right:0','z-index:99998',
'background:'+c.bg,'border-bottom:1px solid '+c.border,
'padding:10px 24px','display:flex','align-items:center','justify-content:center',
'gap:10px','font-family:Outfit,sans-serif','font-size:13px','font-weight:500',
'color:'+c.text,'box-shadow:0 2px 8px rgba(0,0,0,.06)'
].join(';');
banner.innerHTML = '<span style="font-size:15px">'+c.icon+'</span>' +
'<span>'+a.msg+'</span>' +
'<button onclick="this.parentNode.style.display=\'none\'" style="margin-left:auto;background:none;border:none;cursor:pointer;font-size:16px;color:'+c.text+';opacity:.5;padding:0 4px;line-height:1;" title="Dismiss">×</button>';
document.body.style.paddingTop = '42px';
document.body.insertBefore(banner, document.body.firstChild);
}
if(document.readyState === 'loading'){
document.addEventListener('DOMContentLoaded', showSiteAlert);
} else {
showSiteAlert();
}
})();