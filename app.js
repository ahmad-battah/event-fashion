const D=window.SITE_DATA, app=document.getElementById('app');
const cart=()=>JSON.parse(localStorage.getItem('event_cart')||'[]');
const saveCart=c=>{localStorage.setItem('event_cart',JSON.stringify(c));document.getElementById('cartcount').textContent=c.reduce((a,i)=>a+i.qty,0)};
saveCart(cart());
function priceOf(m){ // من قاعدة البيانات: سعر العرض والتوصيل من لوحة التحكم
  if(m.fromDb){if(m.sale_price)return {price:+m.sale_price,delivery:+m.delivery_fee||0,offer:true};
    return {price:+m.price,delivery:+m.delivery_fee||0};}
  if(m.n===8){ // محلياً: عرض موديل 8 قابل للتعديل من data.js، ليس سعراً دائماً
    const o=D.config.model8_offer;
    if(o.active && new Date()<=new Date(o.ends+'T23:59:59')) return {price:o.price,delivery:o.delivery,offer:true,ends:o.ends};
    return {price:o.normal_price,delivery:o.normal_delivery};}
  return {price:m.price,delivery:0};
}
const priceText=m=>{const p=priceOf(m);if(p.offer)return `${p.price} دينار${p.delivery?' + '+p.delivery+' توصيل':' شامل التوصيل'}${p.ends?' (عرض حتى '+p.ends+')':' (عرض)'}`;return p.delivery?`${p.price} دينار + ${p.delivery} توصيل`:`${p.price} دينار شامل التوصيل`};
const sizes=m=>{let s=(m.sizes&&m.sizes.length)?m.sizes.map(Number):[];if(!s.length)for(let i=m.smin;i<=m.smax;i+=2)s.push(i);
 // موديل 9: المتوفر 40–42 فقط (40 غير موجود أصلاً بقائمة المقاسات) — تُلغى القيود إذا حُذفت ملاحظة التوفر من اللوحة عند رجوع المخزون
 if(m.n===9&&(m.stock_note||'').includes('40')&&!s.includes(40))s=[40,...s];
 return [...new Set(s)].sort((a,b)=>a-b)};
// توفر اللون×المقاس حسب ملاحظة التوفر الحالية؛ حذف الملاحظة من لوحة التحكم يرفع القيد عند رجوع المخزون
function isAvailable(m,colour,size){size=+size;const note=m.stock_note||'';
 if(m.n===7&&note.includes('مقاس 50 خالص')){
  if(size===50)return false;
  if(size===48&&!['أسود','بيج'].includes(colour))return false;
  if(colour==='أخضر غامق'&&![40,42].includes(size))return false;}
 if(m.n===9&&note.includes('40'))return [40,42].includes(size);
 return true}
const firstAvailableSize=(m,colour)=>sizes(m).find(s=>isAvailable(m,colour,s));
const trust=`<div class="trust">🌸 <b>قيسي وافحصي قبل الدفع</b> — الدفع عند الاستلام، وإذا ما عجبك بيرجع مع المندوب بنفس الوقت وبتدفعي بس 2 دينار بدل توصيل.</div>`;
function card(m){return `<a class="card" href="#/product/${m.n}"><img loading="lazy" src="${m.images[0]}" alt="جلباب موديل ${m.n}"><div class="b"><b>${m.name||'جلباب موديل '+m.n}</b>${m.name?'':'<br>'+m.title}<br><span class="price">${priceText(m)}</span>${Math.max(...sizes(m).map(Number))>=56?' <span class="badge">مقاسات كبيرة لحد 56</span>':''}</div></a>`}
const VIDEOS={2:['videos/model2.mp4'],11:['videos/model11.mp4'],12:['videos/model12-navy.mp4','videos/model12-brown.mp4'],13:['videos/model13.mp4'],14:['videos/model14.mp4'],15:['videos/model15.mp4']};
function home(){app.innerHTML=`<div class="hero"><div>
<p class="kicker">تشكيلة الشتاء ✦ EVENT FASHION</p>
<h1>فخامة تليق فيكي،<br>وقالب يطلع مضبوط عليكي</h1>
<p>جلابيب ايفينت الشتوية بقماش فائق الجودة وقالب مدروس على أعلى مستوى — القطعة بتحكي عن حالها لما تنلبس. 25 دينار شامل التوصيل، وقيسي وافحصي قبل ما تدفعي.</p>
<a class="btn" href="#/shop">شوفي الموديلات</a><a class="btn alt" href="#/sizes">دليل المقاسات</a>
</div><div class="vid"><video autoplay muted loop playsinline preload="metadata" poster="images/model13-1.jpg" src="videos/hero.mp4"></video></div></div>
${trust}
<div class="sec"><h2>لماذا ايفينت؟</h2><p class="sub">براند راقي وفخم، والزبونات بيطلبوه بالاسم</p>
<div class="why">
<div class="w"><div class="ic">✦</div><h3>قالب مدروس</h3><p>قصّة مضبوطة على أعلى مستوى، بتطلع القطعة كاملة عليكي لما تلبسيها — مش بس حلوة على العلّاقة.</p></div>
<div class="w"><div class="ic">✦</div><h3>قماش فائق الجودة</h3><p>خامات تقيلة ومرتبة مختارة بعناية، وتشطيب نظيف من أول تفصيل لآخر تفصيل.</p></div>
<div class="w"><div class="ic">✦</div><h3>قياس قبل الدفع</h3><p>الدفع عند الاستلام، وقيسي وافحصي بوجود المندوب — وإذا ما عجبك بيرجع معه بـ2 دينار بس.</p></div>
</div></div>
<div class="sec"><h2>رحلتك معنا في كل خطوة</h2><p class="sub">من اختيار الموديل لحد ما توصلك القطعة</p>
<div class="journey">
<div class="j"><div class="num">01</div><h3>اختاري موديلك</h3><p>تصفحي الموديلات والألوان، واكتبي طولك ووزنك وإحنا بنختارلك المقاس الأنسب.</p></div>
<div class="j"><div class="num">02</div><h3>اطلبي أونلاين</h3><p>اسمك ورقمك وعنوانك، وبيوصلك تأكيد برقم طلبك. بدون دفع إلكتروني.</p></div>
<div class="j"><div class="num">03</div><h3>التوصيل لبابك</h3><p>لكل محافظات المملكة خلال 24–48 ساعة، والسعر شامل التوصيل.</p></div>
<div class="j"><div class="num">04</div><h3>قيسي وافحصي</h3><p>المندوب بيستنى، بتقيسي وبتفحصي القطعة على راحتك قبل أي دفع.</p></div>
<div class="j"><div class="num">05</div><h3>ادفعي عند الاستلام</h3><p>عجبك؟ ادفعي واستلمي. ما عجبك؟ بيرجع مع المندوب وبتدفعي بس 2 دينار.</p></div>
</div></div>
<div class="sec"><h2>الموديلات</h2><p class="sub">كل موديل 25 دينار شامل التوصيل ما عدا العروض الموضحة</p>
<div class="grid">${D.models.map(card).join('')}</div></div>`}
function shop(){app.innerHTML=`<h2 class="page-title">كل الجلابيب</h2>${trust}<div class="grid">${D.models.map(card).join('')}</div>`}
let sel={},currentModel=null;
function product(n){const m=D.models.find(x=>x.n==n);if(!m)return home();currentModel=m;
 sel={colour:m.colours[0],size:firstAvailableSize(m,m.colours[0])};
 app.innerHTML=`<div class="product"><div class="gallery"><img class="main" id="mainimg" src="${m.images[0]}" alt="جلباب موديل ${m.n}">
 <div class="thumbs">${m.images.map((i,x)=>`<img src="${i}" alt="جلباب موديل ${m.n} — صورة ${x+1}" onclick="document.getElementById('mainimg').src='${i}'">`).join('')}</div>
 ${(VIDEOS[m.n]||[]).map(v=>`<div class="pvideo"><video controls playsinline preload="none" poster="${m.images[0]}" src="${v}"></video></div>`).join('')}</div>
 <div><h2 class="page-title">${m.name||'جلباب موديل '+m.n}</h2><p>${m.desc}</p>
 <p class="price" style="font-size:22px">${priceText(m)}</p>${trust}
 <p><b>القماش:</b> ${m.fabric}${m.lined?` · ${m.lined}`:''}<br><b>الطول:</b> ${m.length} سم من الكتف</p>
 ${m.stock_note?`<p class="err">ملاحظة توفر: ${m.stock_note}</p>`:''}
 <p><b>اللون:</b><br>${m.colours.map((c,i)=>`<button type="button" class="chip ${i==0?'on':''}" aria-pressed="${i==0}" onclick="pick(this,'colour','${c}')">${c}</button>`).join('')}</p>
 <p><b>المقاس:</b><br><span id="sizechips">${sizes(m).map(s=>{const ok=isAvailable(m,sel.colour,s);return `<button type="button" class="chip ${s===sel.size?'on':''}${ok?'':' off'}" data-size="${s}" aria-pressed="${s===sel.size}" ${ok?`onclick="pick(this,'size',${s})"`:'disabled title="خالص حالياً"'}>${s}${ok?'':' ✕'}</button>`}).join('')}</span></p>
 <div class="err" id="stockerr"></div>
 <p>مش متأكدة من مقاسك؟ اكتبي طولك ووزنك عند الطلب وإحنا بنختارلك الأنسب.</p>
 <button class="btn" onclick="addToCart(${m.n})">أضيفي للسلة</button>
 <a class="btn alt" target="_blank" href="${D.config.messenger}">اسألي على فيسبوك</a>
 </div></div>`}
window.pick=(el,k,v)=>{if(el.classList.contains('off'))return;sel[k]=v;[...el.parentNode.querySelectorAll('.chip')].forEach(c=>{c.classList.remove('on');c.setAttribute('aria-pressed','false')});el.classList.add('on');el.setAttribute('aria-pressed','true');
 if(k==='colour'&&currentModel){if(!isAvailable(currentModel,sel.colour,sel.size))sel.size=firstAvailableSize(currentModel,sel.colour);
  document.querySelectorAll('#sizechips .chip').forEach(c=>{const s=+c.dataset.size,ok=isAvailable(currentModel,sel.colour,s);
   c.classList.toggle('off',!ok);c.classList.toggle('on',s===sel.size);c.setAttribute('aria-pressed',String(s===sel.size));c.textContent=s+(ok?'':' ✕');
   c.disabled=!ok;c.title=ok?'':'خالص حالياً';c.onclick=ok?()=>pick(c,'size',s):null;});}};
window.addToCart=n=>{const m=D.models.find(x=>x.n===n);
 if(!m||!isAvailable(m,sel.colour,sel.size)){const e=document.getElementById('stockerr');if(e)e.textContent='هالمقاس بهاللون خالص حالياً، اختاري مقاس أو لون ثاني 🌸';return}
 const c=cart();const f=c.find(i=>i.n===n&&i.colour===sel.colour&&i.size===sel.size);
 f?f.qty++:c.push({n,colour:sel.colour,size:sel.size,qty:1});saveCart(c);location.hash='#/cart'};
function totals(c){let sub=0,del=0;c.forEach(i=>{const m=D.models.find(x=>x.n===i.n),p=priceOf(m);sub+=p.price*i.qty;del=Math.max(del,p.delivery)});return{sub,del,total:sub+del}}
const cartItemOk=i=>{const m=D.models.find(y=>y.n===i.n);return !!m&&isAvailable(m,i.colour,i.size)};
function cartPage(){const c=cart();if(!c.length){app.innerHTML='<h2 class="page-title">السلة فارغة</h2><a class="btn" href="#/shop">شوفي الموديلات</a>';return}
 const t=totals(c),bad=c.some(i=>!cartItemOk(i));
 app.innerHTML=`<h2 class="page-title">سلة الطلب</h2><table><tr><th>القطعة</th><th>اللون</th><th>المقاس</th><th>الكمية</th><th>السعر</th><th></th></tr>
 ${c.map((i,x)=>{const m=D.models.find(y=>y.n===i.n);return `<tr><td>جلباب موديل ${i.n}${cartItemOk(i)?'':' <span class="err">(خالص حالياً)</span>'}</td><td>${i.colour}</td><td>${i.size}</td><td>${i.qty}</td><td>${priceOf(m).price*i.qty} دينار</td><td><button onclick="rm(${x})">حذف</button></td></tr>`}).join('')}</table>
 <p>المجموع: ${t.sub} دينار · التوصيل: ${t.del?t.del+' دينار':'مجاني'} · <b>الإجمالي عند الاستلام: ${t.total} دينار</b></p>${trust}
 ${bad?'<p class="err">في قطعة بالسلة خالصة حالياً — احذفيها أو بدّلي مقاسها/لونها قبل إتمام الطلب 🌸</p>':'<a class="btn" href="#/checkout">إتمام الطلب — الدفع عند الاستلام</a>'}`}
window.rm=x=>{const c=cart();c.splice(x,1);saveCart(c);cartPage()};
const govs=['عمّان','الزرقاء','إربد','البلقاء','مادبا','الكرك','الطفيلة','معان','العقبة','المفرق','جرش','عجلون'];
function checkout(){const c=cart();if(!c.length||c.some(i=>!cartItemOk(i)))return cartPage();const t=totals(c);
 app.innerHTML=`<h2 class="page-title">إتمام الطلب</h2><p>الإجمالي عند الاستلام: <b>${t.total} دينار</b> (توصيل ${t.del?t.del+' دينار':'مجاني'})</p>${trust}
 <form id="of">
 <label>الاسم الكامل *</label><input name="name" required>
 <label>رقم الهاتف *</label><input name="phone" inputmode="tel" placeholder="07xxxxxxxx" required><div class="err" id="perr"></div>
 <label>المحافظة *</label><select name="gov" required><option value="">اختاري</option>${govs.map(g=>`<option>${g}</option>`).join('')}</select>
 <label>المنطقة *</label><input name="area" required>
 <label>العنوان بالتفصيل *</label><input name="address" required>
 <label>الطول (سم) — اختياري، بيساعدنا نختار المقاس</label><input name="height" type="number" min="120" max="210">
 <label>الوزن (كغ) — اختياري</label><input name="weight" type="number" min="30" max="250">
 <label>ملاحظات</label><textarea name="notes"></textarea>
 <button class="btn" type="submit">تأكيد الطلب</button></form>`;
 document.getElementById('of').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
  const phone=(f.get('phone')||'').replace(/[\s-]/g,'').replace(/^\+962/,'0');
  if(!/^07[789]\d{7}$/.test(phone)){document.getElementById('perr').textContent='رقم هاتف أردني غير صحيح — لازم يبدأ بـ 077 أو 078 أو 079 ويكون 10 أرقام.';return}
  const order={id:'EV-'+Date.now().toString(36).toUpperCase(),at:new Date().toISOString(),items:c,total:t.total,
    customer:Object.fromEntries(f),phone,status:'جديد — بانتظار التأكيد'};
  const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='جاري إرسال الطلب...';
  try{
   const r=await fetch('https://ohyntrnzyngcqcdgtgcy.supabase.co/rest/v1/orders',{method:'POST',
    headers:{'apikey':'sb_publishable_zO6cox3tgDyPHX8e_eHE0Q_lMiuEA83','Authorization':'Bearer sb_publishable_zO6cox3tgDyPHX8e_eHE0Q_lMiuEA83','Content-Type':'application/json','Prefer':'return=minimal'},
    body:JSON.stringify({order_number:order.id,customer_name:f.get('name'),phone,governorate:f.get('gov'),area:f.get('area'),address:f.get('address'),
     height_cm:f.get('height')?+f.get('height'):null,weight_kg:f.get('weight')?+f.get('weight'):null,notes:f.get('notes')||null,
     items:c,subtotal:t.sub,delivery_fee:t.del,total:t.total,status:'new',source:'website'})});
   if(!r.ok)throw new Error(r.status);
  }catch(err){btn.disabled=false;btn.textContent='تأكيد الطلب';
   document.getElementById('perr').textContent='صار خطأ بإرسال الطلب، جرّبي مرة ثانية أو راسلينا على فيسبوك.';return}
  saveCart([]);
  app.innerHTML=`<section class="page"><h2 class="page-title">تم استلام طلبك 🌸</h2><p>رقم الطلب: <b>${order.id}</b></p>
  <p>الإجمالي عند الاستلام: <b>${order.total} دينار</b>. رح نتواصل معك للتأكيد، والتوصيل خلال 24–48 ساعة. قيسي وافحصي قبل الدفع.</p>
  <a class="btn" href="#/shop">تابعي التسوق</a></section>`}}
const pages={
 info:`<section class="page"><h2 class="page-title">التوصيل والإرجاع</h2><p>التوصيل لجميع محافظات المملكة خلال 24–48 ساعة، ومجاني عند الاستلام (ما عدا عروض خاصة بيكون التوصيل فيها موضحاً على المنتج).</p><p><b>قيسي وافحصي قبل الدفع:</b> الدفع عند الاستلام فقط. إذا ما عجبتك القطعة، بترجع مع المندوب بنفس الوقت وبتدفعي بس 2 دينار بدل توصيل.</p></section>`,
 sizes:`<section class="page"><h2 class="page-title">دليل المقاسات</h2><p>المقاسات من 40 لحد 56 حسب الموديل، والطول 150 سم من الكتف. موديلات المقاسات الكبيرة لحد 56 متوفرة بعدة موديلات.</p><p>مش متأكدة من مقاسك؟ اكتبي طولك ووزنك في نموذج الطلب وإحنا بنختارلك المقاس الأنسب عشان يطلع مضبوط من أول مرة.</p></section>`,
 wholesale:`<section class="page"><h2 class="page-title">الجملة</h2><p>محلات ايفينت متخصصة بالجملة، والمحل للجملة فقط — البيع بالتجزئة أونلاين.</p><p>للاستفسار عن الجملة: <a href="tel:${D.config.wholesale_phone}">${D.config.wholesale_phone}</a></p><p>وسط البلد، شارع المحكمة الشرعية القديمة، محلات ايفينت فاشن.</p></section>`,
 contact:`<section class="page"><h2 class="page-title">تواصل معنا</h2><p>راسلينا على <a target="_blank" href="${D.config.messenger}">صفحتنا على فيسبوك</a> وبنرد عليكي بأسرع وقت.</p><p>المحل للجملة فقط، والبيع بالتجزئة أونلاين: وسط البلد، شارع المحكمة الشرعية القديمة، محلات ايفينت فاشن.</p></section>`,
 about:`<section class="page"><h2 class="page-title">من نحن</h2><p>ايفينت فاشن براند جلابيب نسائية راقي وفخم، معروف بجودة قماشه وقالبِه المدروس اللي بيطلع مضبوط لما ينلبس. البيع بالتجزئة أونلاين مع قياس وفحص قبل الدفع، والمحل في وسط البلد للجملة.</p></section>`};
function route(){const h=location.hash||'#/';window.scrollTo(0,0);
 if(h==='#/'||h==='#')home();else if(h==='#/shop')shop();
 else if(h.startsWith('#/product/'))product(+h.split('/')[2]);
 else if(h==='#/cart')cartPage();else if(h==='#/checkout')checkout();
 else if(pages[h.slice(2)])app.innerHTML=pages[h.slice(2)];else home()}
addEventListener('hashchange',route);route();
// المنتجات من Supabase (تُدار من لوحة التحكم) — وإذا فشل الاتصال أو الجدول فارغ تبقى بيانات data.js المحلية
(async()=>{try{
  const ctl=new AbortController();setTimeout(()=>ctl.abort(),4000);
  const r=await fetch('https://ohyntrnzyngcqcdgtgcy.supabase.co/rest/v1/products?select=*&active=eq.true&order=sort_order.asc',
   {headers:{'apikey':'sb_publishable_zO6cox3tgDyPHX8e_eHE0Q_lMiuEA83'},signal:ctl.signal});
  if(!r.ok)return;const rows=await r.json();
  if(!Array.isArray(rows)||!rows.length)return;
  D.models=rows.map(p=>({n:p.id,fromDb:true,name:p.name,title:'',desc:p.description||'',
    fabric:p.fabric||'',lined:p.lining||'',colours:p.colors||[],sizes:p.sizes||[],
    price:p.price,sale_price:p.sale_price,delivery_fee:p.delivery_fee,length:150,
    images:(p.images&&p.images.length)?p.images:['images/model1-1.jpg'],stock_note:p.availability_note||''}));
  if(['','#/','#/shop'].includes(location.hash)||location.hash.startsWith('#/product/'))route();
}catch(e){}})();
