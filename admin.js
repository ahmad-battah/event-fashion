const SB_URL='https://ohyntrnzyngcqcdgtgcy.supabase.co';
const SB_KEY='sb_publishable_zO6cox3tgDyPHX8e_eHE0Q_lMiuEA83'; // publishable فقط — لا مفاتيح سرية هنا
const ADMIN_EMAIL='ahmadbattah5156529@gmail.com';
const sb=window.supabase.createClient(SB_URL,SB_KEY);
const root=document.getElementById('admin');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STATUS={new:'جديد',confirmed:'مؤكد',preparing:'قيد التجهيز',shipped:'تم الشحن',delivered:'تم التسليم',cancelled:'ملغي',returned:'مرتجع',test:'تجريبي'};
let tab='orders', orders=[], products=[], editing=null, formImages=[];

document.getElementById('logout').onclick=async()=>{await sb.auth.signOut();render()};

async function render(){
  const {data:{session}}=await sb.auth.getSession();
  document.getElementById('logout').style.display=session?'':'none';
  if(!session)return loginView();
  if(session.user.email!==ADMIN_EMAIL){
    root.innerHTML=`<div class="box"><h2>هذا الحساب غير مخوّل</h2><p>الدخول مسموح فقط لإيميل الإدارة.</p></div>`;return;
  }
  root.innerHTML=`
   <div class="tabs">
     <button class="tab ${tab==='orders'?'on':''}" onclick="setTab('orders')">الطلبات</button>
     <button class="tab ${tab==='products'?'on':''}" onclick="setTab('products')">الموديلات والصور</button>
   </div><div id="tabbody">جاري التحميل...</div>`;
  tab==='orders'?loadOrders():loadProducts();
}
window.setTab=t=>{tab=t;editing=null;render()};

function loginView(){
  root.innerHTML=`<div class="box" style="max-width:460px;margin:40px auto;text-align:center">
   <h2>دخول الإدارة</h2>
   <p>بنبعتلك رابط دخول على إيميلك، بدون كلمة سر.</p>
   <p class="small" dir="ltr">${ADMIN_EMAIL}</p>
   <button class="btn" id="sendlink">أرسل رابط الدخول</button>
   <p id="loginmsg"></p></div>`;
  document.getElementById('sendlink').onclick=async e=>{
    e.target.disabled=true;
    const {error}=await sb.auth.signInWithOtp({email:ADMIN_EMAIL,
      options:{emailRedirectTo:location.href.split('#')[0]}});
    document.getElementById('loginmsg').innerHTML=error
      ?`<span class="err">ما زبط الإرسال: ${esc(error.message)}</span>`
      :`<span class="ok">تم 🌸 افتح إيميلك واضغط رابط الدخول، وبترجع لهون مسجّل دخول.</span>`;
    e.target.disabled=false;
  };
}

/* ---------- الطلبات ---------- */
async function loadOrders(){
  const {data,error}=await sb.from('orders').select('*').order('created_at',{ascending:false}).limit(200);
  const b=document.getElementById('tabbody');if(!b)return;
  if(error){b.innerHTML=`<div class="box err">تعذّر تحميل الطلبات: ${esc(error.message)}<br>تأكد إن ملف supabase-setup.sql تنفّذ في Supabase.</div>`;return}
  orders=data||[];drawOrders('');
}
function drawOrders(q){
  const b=document.getElementById('tabbody');
  const list=orders.filter(o=>!q||(o.phone||'').includes(q)||(o.order_number||'').toLowerCase().includes(q.toLowerCase()));
  b.innerHTML=`
   <input id="osearch" placeholder="ابحث برقم الهاتف أو رقم الطلب" value="${esc(q)}" oninput="drawOrders(this.value)">
   <p class="small">${list.length} طلب</p>
   ${list.map(o=>`<div class="box">
     <div class="row"><b>${esc(o.order_number||'')}</b><span class="st">${esc(STATUS[o.status]||o.status||'')}</span>
       <span class="small">${o.created_at?new Date(o.created_at).toLocaleString('ar-JO'):''}</span>
       <b style="margin-inline-start:auto">${esc(o.total)} دينار</b></div>
     <p><b>${esc(o.customer_name)}</b> · <a href="tel:${esc(o.phone)}" dir="ltr">${esc(o.phone)}</a><br>
     ${esc(o.governorate)} — ${esc(o.area)} — ${esc(o.address)}
     ${o.height_cm||o.weight_kg?`<br>الطول: ${esc(o.height_cm??'—')} سم · الوزن: ${esc(o.weight_kg??'—')} كغ`:''}
     ${o.notes?`<br>ملاحظات: ${esc(o.notes)}`:''}</p>
     <ul>${(Array.isArray(o.items)?o.items:[]).map(i=>`<li>موديل ${esc(i.n)} — ${esc(i.colour)} — مقاس ${esc(i.size)} × ${esc(i.qty)}</li>`).join('')}</ul>
     <p class="small">المجموع ${esc(o.subtotal)} + توصيل ${esc(o.delivery_fee)} = <b>${esc(o.total)} دينار</b> عند الاستلام</p>
     <label>الحالة</label>
     <select class="stsel" onchange="setStatus('${o.id}',this.value)">
       ${Object.entries(STATUS).filter(([k])=>k!=='test').map(([k,v])=>`<option value="${k}" ${o.status===k?'selected':''}>${v}</option>`).join('')}
     </select>
   </div>`).join('')||'<div class="box">لا طلبات بعد.</div>'}`;
  const s=document.getElementById('osearch');
  if(q){s.focus();s.setSelectionRange(s.value.length,s.value.length)}
}
window.drawOrders=drawOrders;
window.setStatus=async(id,status)=>{
  const {error}=await sb.from('orders').update({status}).eq('id',id);
  if(error){alert('ما تغيّرت الحالة: '+error.message);loadOrders();return}
  const o=orders.find(x=>x.id===id);if(o)o.status=status;
};

/* ---------- المنتجات ---------- */
async function loadProducts(){
  const {data,error}=await sb.from('products').select('*').order('sort_order',{ascending:true});
  const b=document.getElementById('tabbody');if(!b)return;
  if(error){b.innerHTML=`<div class="box err">تعذّر تحميل الموديلات: ${esc(error.message)}<br>تأكد إن ملف supabase-setup.sql تنفّذ في Supabase.</div>`;return}
  products=data||[];drawProducts();
}
function drawProducts(){
  const b=document.getElementById('tabbody');
  b.innerHTML=`<button class="btn" onclick="editProduct(null)">+ إضافة موديل جديد</button>
   ${products.map(p=>`<div class="box"><div class="row">
     ${p.images&&p.images[0]?`<img src="${esc(p.images[0])}" alt="">`:''}
     <div style="flex:1"><b>${esc(p.name)}</b><br>
       <span class="price">${p.sale_price?p.sale_price+' دينار (عرض، الأصلي '+p.price+')':p.price+' دينار'}</span>
       ${p.delivery_fee?' + '+p.delivery_fee+' توصيل':' شامل التوصيل'}<br>
       <span class="small">${esc((p.colors||[]).join('، '))} · مقاسات ${esc((p.sizes||[]).join('، '))}</span><br>
       <span class="st">${p.active?'ظاهر بالموقع':'مخفي'}</span></div>
     <div>
       <button class="mini" onclick="editProduct(${p.id})">تعديل</button>
       <button class="mini" onclick="toggleProduct(${p.id},${!p.active})">${p.active?'إخفاء':'إظهار'}</button>
       <button class="mini danger" onclick="deleteProduct(${p.id})">حذف</button>
     </div></div></div>`).join('')||'<div class="box">لا موديلات بعد — نفّذ supabase-setup.sql أولاً.</div>'}`;
}
window.toggleProduct=async(id,active)=>{
  const {error}=await sb.from('products').update({active}).eq('id',id);
  if(error)return alert('ما زبط: '+error.message);loadProducts();
};
window.deleteProduct=async id=>{
  if(!confirm('متأكد بدك تحذف هالموديل نهائياً؟ الإخفاء غالباً أفضل.'))return;
  const {error}=await sb.from('products').delete().eq('id',id);
  if(error)return alert('ما انحذف: '+error.message);loadProducts();
};
window.editProduct=id=>{
  editing=id?products.find(p=>p.id===id):{name:'',price:25,sale_price:'',delivery_fee:0,colors:[],sizes:['40','42','44','46','48','50','52'],
    fabric:'',lining:'مبطن كامل ما عدا الكم',description:'',availability_note:'',images:[],active:true,
    sort_order:(products.reduce((a,p)=>Math.max(a,p.sort_order||0),0)+1)};
  formImages=[...(editing.images||[])];
  const p=editing,b=document.getElementById('tabbody');
  b.innerHTML=`<form class="box" id="pf">
   <h3>${id?'تعديل موديل':'موديل جديد'}</h3>
   <label>اسم الموديل *</label><input name="name" required value="${esc(p.name)}" placeholder="جلباب موديل 16 — ...">
   <label>السعر (دينار) *</label><input name="price" type="number" step="0.5" min="0" required value="${esc(p.price)}">
   <label>سعر العرض (اختياري — اتركه فارغاً بدون عرض)</label><input name="sale_price" type="number" step="0.5" min="0" value="${esc(p.sale_price??'')}">
   <label>أجرة التوصيل (0 = شامل التوصيل)</label><input name="delivery_fee" type="number" step="0.5" min="0" value="${esc(p.delivery_fee??0)}">
   <label>الألوان (افصل بينها بفاصلة)</label><input name="colors" value="${esc((p.colors||[]).join('، '))}">
   <label>المقاسات (افصل بينها بفاصلة)</label><input name="sizes" value="${esc((p.sizes||[]).join('، '))}">
   <label>القماش</label><input name="fabric" value="${esc(p.fabric||'')}">
   <label>التبطين</label><input name="lining" value="${esc(p.lining||'')}">
   <label>الوصف</label><textarea name="description" rows="3">${esc(p.description||'')}</textarea>
   <label>ملاحظة توفر (اختياري)</label><input name="availability_note" value="${esc(p.availability_note||'')}">
   <label>ترتيب العرض</label><input name="sort_order" type="number" value="${esc(p.sort_order??0)}">
   <label><input type="checkbox" name="active" ${p.active?'checked':''} style="width:auto"> ظاهر بالموقع</label>
   <label>صور الموديل</label>
   <div class="thumbwrap" id="thumbs"></div>
   <input type="file" id="imgfile" accept="image/jpeg,image/png,image/webp" multiple>
   <p class="small" id="upmsg">الصورة الأولى هي الرئيسية. الرفع بيروح لمخزن product-images.</p>
   <button class="btn" type="submit">حفظ الموديل</button>
   <button class="btn alt" type="button" onclick="loadProducts()">إلغاء</button>
   <p id="pfmsg"></p></form>`;
  drawThumbs();
  document.getElementById('imgfile').onchange=uploadImages;
  document.getElementById('pf').onsubmit=saveProduct;
};
function drawThumbs(){
  document.getElementById('thumbs').innerHTML=formImages.map((u,i)=>
   `<figure><img src="${esc(u)}" alt=""><button type="button" class="mini danger" onclick="rmImage(${i})">حذف</button></figure>`).join('')
   ||'<span class="small">لا صور بعد.</span>';
}
window.rmImage=i=>{formImages.splice(i,1);drawThumbs()};
async function uploadImages(e){
  const msg=document.getElementById('upmsg');
  for(const file of e.target.files){
    msg.textContent='جاري رفع '+file.name+'...';
    const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
    const path=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
    const {error}=await sb.storage.from('product-images').upload(path,file,{contentType:file.type});
    if(error){msg.innerHTML='<span class="err">فشل رفع '+esc(file.name)+': '+esc(error.message)+'</span>';continue}
    formImages.push(sb.storage.from('product-images').getPublicUrl(path).data.publicUrl);
    drawThumbs();
  }
  msg.textContent='خلص الرفع 🌸 لا تنسى تضغط حفظ الموديل.';
  e.target.value='';
}
const splitList=v=>v.split(/[,،]/).map(x=>x.trim()).filter(Boolean);
async function saveProduct(e){
  e.preventDefault();
  const f=new FormData(e.target),msg=document.getElementById('pfmsg');
  const row={name:f.get('name').trim(),price:+f.get('price'),
    sale_price:f.get('sale_price')===''?null:+f.get('sale_price'),
    delivery_fee:+f.get('delivery_fee')||0,
    colors:splitList(f.get('colors')),sizes:splitList(f.get('sizes')),
    fabric:f.get('fabric')||null,lining:f.get('lining')||null,
    description:f.get('description')||null,availability_note:f.get('availability_note')||null,
    sort_order:+f.get('sort_order')||0,active:!!f.get('active'),images:formImages};
  const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;
  const {error}=editing.id
    ?await sb.from('products').update(row).eq('id',editing.id)
    :await sb.from('products').insert(row);
  btn.disabled=false;
  if(error){msg.innerHTML='<span class="err">ما انحفظ: '+esc(error.message)+'</span>';return}
  loadProducts();
}

sb.auth.onAuthStateChange(()=>render());
render();
