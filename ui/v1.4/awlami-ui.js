/* awlami-ui.js v1.0 - additive layer. Rollback: remove this script and awlami-ui.css. Set window.AWLAMI_UI_OFF=true to disable without removing.
   Config (optional, before this script): window.AWLAMI_UI={nav:[{t:'الرئيسية',href:'/',i:'home'},...],reveal:'selector,list',lift:'selector,list'} */
(function(){
if(window.AWLAMI_UI_OFF||window.__awui)return;window.__awui=1;
var C=window.AWLAMI_UI||{},d=document,h=d.documentElement;
/* v1.2 — central link registry. Every site config references these tokens, so a link change happens here once. */
var LINKS={reels:'https://honda27.github.io/awlami-reels/',app:'https://honda27.github.io/awlami-network/'};
function L(h){return (typeof h==='string'&&h.charAt(0)==='@')?(LINKS[h.slice(1)]||'#'):h}
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function ready(f){d.readyState!=='loading'?f():d.addEventListener('DOMContentLoaded',f)}
var IC={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 016 0"/>',spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',dl:'<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'};
function cur(href){try{var u=new URL(href,location.href);return u.origin===location.origin&&u.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,'')&&u.search===location.search&&u.hash===location.hash}catch(e){return false}}
function nav(){
 var items=C.nav;if(!items||!items.length||d.querySelector('.aw-nav'))return;
 if(C.reels!==false&&!items.some(function(x){return x&&x.href==='@reels'}))items=items.concat([{t:'ريلز',href:'@reels',i:'film'}]);
 var n=d.createElement('nav');n.className='aw-nav';n.setAttribute('aria-label','التنقل السريع');n.setAttribute('data-n',Math.min(items.length,6));
 items.slice(0,6).forEach(function(it){var a=d.createElement('a');a.href=L(it.href);
  a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[it.i]||IC.grid)+'</svg><span></span>';a.lastChild.textContent=it.t;
  if(cur(L(it.href)))a.setAttribute('aria-current','page');n.appendChild(a)});
 d.body.appendChild(n)}
function topbar(){
 var m=C.msgs||(C.msgs===false?{}:{href:'@app',pos:'fab'}),nf=C.notif||{};
 if(!m.href&&!nf.href)return;
 if(d.querySelector('.aw-topbar'))return;
 var w=d.createElement('div');w.className='aw-topbar';w.setAttribute('dir','rtl');
 var pos=(m.pos||nf.pos||'fab');w.setAttribute('data-pos',pos);
 function btn(href,label,icon,cls){
  var a=d.createElement('a');a.className='aw-tb'+(cls?' '+cls:'');a.href=L(href);a.setAttribute('rel','noopener');
  a.setAttribute('aria-label',label);a.title=label;
  a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg><b></b>';
  w.appendChild(a);return a}
 var MSG='<path d="M21 12a8 8 0 01-8 8H7l-4 3 1.5-4.5A8 8 0 1121 12z"/>';
 var BELL='<path d="M18 16V11a6 6 0 10-12 0v5l-2 3h16z"/><path d="M10 21h4"/>';
 if(nf.href)btn(nf.href,'الإشعارات',BELL,'aw-tb-notif');
 if(m.href)btn(m.href,'الرسائل',MSG,'aw-tb-msg');
 d.body.appendChild(w);
 if(nf.count)setNotif(nf.count);
}
function setNotif(n){
 var b=d.querySelector('.aw-topbar .aw-tb-notif b');if(!b)return;
 var v=Math.max(0,parseInt(n,10)||0);
 b.textContent=v>9?'9+':(v?v:'');
 b.style.display=v?'block':'none';
}
function progress(){
 var p=d.createElement('div');p.className='aw-progress';p.setAttribute('aria-hidden','true');p.innerHTML='<i></i>';d.body.appendChild(p);var b=p.firstChild,t=0;
 function u(){t=0;var m=h.scrollHeight-h.clientHeight;b.style.transform='scaleX('+(m>0?Math.min(1,h.scrollTop/m):0)+')'}
 addEventListener('scroll',function(){t||(t=requestAnimationFrame(u))},{passive:true});u()}
function reveal(){
 if(reduce||!('IntersectionObserver' in window))return;
 var sel=C.reveal||'.post,.post-outer,.blog-post,.widget.FeaturedPost,.card,.item,article,.aw-store';
 var els=[].slice.call(d.querySelectorAll(sel)).filter(function(e){var r=e.getBoundingClientRect();return r.top>innerHeight*.9&&r.height>40}).slice(0,60);
 if(!els.length)return;
 var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('aw-in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.05});
 els.forEach(function(e,i){e.classList.add('aw-pre');e.style.transitionDelay=Math.min(i%4,3)*60+'ms';io.observe(e)});
 setTimeout(function(){els.forEach(function(e){e.classList.add('aw-in')})},2500)}
function lift(){var sel=C.lift||'.post-outer,.card,.item';[].slice.call(d.querySelectorAll(sel)).slice(0,120).forEach(function(e){e.classList.add('aw-lift')})}
/* helper for the supervisor: builds a Google Play style download section. AwlamiUI.store(container,{icon,title,dev,rating,size,version,href,btn,note,shots:[],about}) */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function store(el,o){if(!el)return;o=o||{};
 var st=[['rating',o.rating],['size',o.size],['version',o.version]].filter(function(x){return x[1]});
 var labs={rating:'التقييم',size:'الحجم',version:'الإصدار'};
 el.className=(el.className?el.className+' ':'')+'aw-store';
 el.innerHTML='<div class="aw-store-head">'+(o.icon?'<img class="aw-store-icon" src="'+esc(o.icon)+'" alt="" width="84" height="84" loading="lazy">':'')+'<div><h2 class="aw-store-title">'+esc(o.title)+'</h2><p class="aw-store-dev">'+esc(o.dev||'')+'</p></div></div>'+
 (st.length?'<div class="aw-store-stats">'+st.map(function(x){return'<div><b>'+esc(x[1])+'</b><small>'+labs[x[0]]+'</small></div>'}).join('')+'</div>':'')+
 '<a class="aw-store-btn" href="'+esc(o.href||'#')+'" rel="noopener">'+esc(o.btn||'تحميل')+'</a>'+(o.note?'<p class="aw-store-note">'+esc(o.note)+'</p>':'')+
 ((o.shots&&o.shots.length)?'<div class="aw-store-shots">'+o.shots.map(function(s){return'<img src="'+esc(s)+'" alt="" loading="lazy">'}).join('')+'</div>':'')+(o.about?'<p class="aw-store-about">'+esc(o.about)+'</p>':'')}
window.AwlamiUI={store:store,setNotif:setNotif,links:LINKS,version:'1.4'};
ready(function(){try{h.classList.add('aw-ui');nav();topbar();progress();lift();reveal()}catch(e){h.classList.remove('aw-ui')}});
})();
