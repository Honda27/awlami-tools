/* متجر أولامي — تحميل البيانات من مصدر واحد (products.json) مع نسخة احتياطية (products.js).
   على Blogger: غيّر DATA_URL إلى رابط الملف المستضاف (raw.githubusercontent أو jsDelivr). */
var DATA_URL = window.AWLAMY_DATA_URL || 'https://honda27.github.io/awlami-tools/store/products.json';

function awlamyRender(){
  var grid=document.getElementById('awlamy-grid'); if(!grid) return;
  grid.innerHTML='';
  var cfg=window.AWLAMY_CONFIG||{};
  (window.AWLAMY_PRODUCTS||[]).forEach(function(p){
    var ref=encodeURIComponent('awlamy-'+p.slug+'-'+Date.now());
    var card=document.createElement('div'); card.className='c';
    var img=document.createElement('img'); img.src=p.cover; img.alt=p.title; img.loading='lazy'; card.appendChild(img);
    var box=document.createElement('div'); box.className='in';
    box.innerHTML='<span class="tag">'+p.tag+'</span><h3>'+p.title+'</h3><p>'+p.desc+'</p>'+
      '<div><span class="old">'+p.was+' ج</span> <span class="pr">'+p.price+' ج</span> <span class="usd">(≈ $'+p.usd+')</span></div>';
    var btns=document.createElement('div'); btns.className='btns'; var any=false;
    if(p.links&&p.links.paymob){
      var a=document.createElement('a'); a.className='b';
      a.href=p.links.paymob+(p.links.paymob.indexOf('?')>-1?'&':'?')+'ref='+ref;
      a.textContent='اشترِ الآن — بطاقة أو محفظة'; btns.appendChild(a); any=true;
    }
    if(p.links&&p.links.gumroad){
      var g=document.createElement('a'); g.className='b alt'; g.href=p.links.gumroad;
      g.textContent='الدفع الدولي (Gumroad)'; btns.appendChild(g); any=true;
    }
    if(!any){ var s=document.createElement('span'); s.className='b off'; s.textContent='قريبًا'; btns.appendChild(s); }
    box.appendChild(btns); card.appendChild(box); grid.appendChild(card);
  });
  var sl=document.getElementById('awlamy-support-line');
  if(sl){ sl.innerHTML = cfg.supportEmail ? 'للاستفسار قبل الشراء: <a href="mailto:'+cfg.supportEmail+'" style="color:#e8b830">'+cfg.supportEmail+'</a>' : ''; }
  var fx=document.getElementById('awlamy-fx');
  if(fx&&window.AWLAMY_META&&window.AWLAMY_META.fx){
    var d=new Date(window.AWLAMY_META.fx.updated);
    fx.textContent='المكافئ بالدولار محسوب بسعر صرف '+window.AWLAMY_META.fx.egp.toFixed(2)+' جنيه للدولار، محدَّث '+d.toLocaleDateString('ar-EG');
  }
}

(function(){
  fetch(DATA_URL,{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
    window.AWLAMY_PRODUCTS=d.products.map(function(p){
      return Object.assign({},p,{usd:Math.round(p.price/d.meta.fx.egp*100)/100});
    });
    window.AWLAMY_CONFIG=d.config; window.AWLAMY_META=d.meta;
    awlamyRender();
  }).catch(function(){ awlamyRender(); });
})();
