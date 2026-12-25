(()=>{
const P=window.PM,$=(s,r=document)=>r.querySelector(s),day=new Date().toLocaleDateString('en-CA');
const offers=P.offers.filter(o=>o.start<=day&&day<=o.end);
const items=[...offers.map(o=>({...o,offer:true})),...P.menu.map(([id,name,price,veg])=>({id,img:id,name,price,veg}))];
const get=(s,k)=>{try{return JSON.parse(s.getItem(k))}catch{return null}},set=(s,k,v)=>{try{s.setItem(k,JSON.stringify(v))}catch{}};
const saved=get(localStorage,'pm-cart')||{};let cart={},focus='';
items.forEach(i=>{if(saved[i.id]>0)cart[i.id]=saved[i.id]});
const valid=n=>Number.isInteger(n)&&n>=1&&n<=10;
const url=Number(new URLSearchParams(location.search).get('table'));
if(valid(url))set(sessionStorage,'pm-qr',url);
const qr=valid(url)?url:get(sessionStorage,'pm-qr');let table=qr||null;
const pad=n=>String(n).padStart(2,'0'),count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const sub=()=>items.reduce((s,i)=>s+i.price*(cart[i.id]||0),0);
const total=()=>sub()+P.charges.reduce((s,c)=>s+Math.round(sub()*c.percent/100),0);
const d=document.body.appendChild(document.createElement('dialog'));d.id='pm';
const fab=document.body.appendChild(document.createElement('button'));fab.id='pmfab';fab.onclick=()=>open();
const toast=document.body.appendChild(document.createElement('div'));toast.id='pmtoast';toast.setAttribute('role','status');
let timer;function say(t){(d.open?d:document.body).append(toast);toast.textContent=t;toast.className='on';clearTimeout(timer);timer=setTimeout(()=>toast.className='',2000)}
const price=i=>i.offer?`<s>₹${i.was}</s> <b>₹${i.price}</b> <em>${Math.round((1-i.price/i.was)*100)}% off</em>`:`<b>₹${i.price}</b>`;
const card=i=>`<div class="it${focus==i.id?' hi':''}" data-item="${i.id}"><img src="assets/${i.img}.jpg" alt="${i.name}"><div><strong>${i.name}</strong><br><span class="${i.veg?'veg':'non'}">●</span> ${i.veg?'Veg':'Non-veg'}${i.offer?' <em>Special offer</em>':''}<br>${price(i)}<div class="q">${cart[i.id]?`<button data-add="${i.id}" data-n="-1" aria-label="Decrease ${i.name}">−</button><b>${cart[i.id]}</b><button data-add="${i.id}" data-n="1" aria-label="Increase ${i.name}">+</button>`:`<button disabled aria-label="Decrease">−</button><b>0</b><button data-add="${i.id}" data-n="1">Add to cart</button>`}</div></div></div>`;
function render(){
 const n=count();fab.textContent=`Cart (${n}) ₹${total()}`;fab.hidden=!n;
 if(!d.open)return;
 const top=d.scrollTop;
 d.innerHTML=`<div class="head"><h3>Your order</h3><button data-act="close">Continue shopping</button></div><div class="cols"><div>
 <h4>${qr?'Your table (set by QR code)':'Choose your table'}</h4><div class="tables">${Array.from({length:10},(_,k)=>k+1).map(t=>{const busy=P.occupied.includes(t)&&t!=qr;return`<button data-table="${t}" class="${t==table?'sel':''}" aria-pressed="${t==table}" ${busy||(qr&&t!=qr)?'disabled':''}>Table ${pad(t)}<small>${t==table?'Selected':busy?'Occupied':qr?'Locked':'Available'}</small></button>`}).join('')}</div>
 <h4>Special offers</h4>${items.filter(i=>i.offer).map(card).join('')||'<p>No offers running today.</p>'}
 <h4>Regular menu</h4>${items.filter(i=>!i.offer).map(card).join('')}</div>
 <aside id="sum"><h4>Order summary</h4><p>Table: ${table?pad(table):'not selected'}</p>
 ${items.filter(i=>cart[i.id]).map(i=>`<div class="ln"><span>${i.name}<br><small>₹${i.price}${i.offer?' offer price':''} × ${cart[i.id]}</small></span><b>₹${i.price*cart[i.id]}</b><button data-remove="${i.id}" aria-label="Remove ${i.name}">✕</button></div>`).join('')||'<p>Your cart is empty. Add a dish to start.</p>'}
 <div class="ln"><span>Subtotal</span><b>₹${sub()}</b></div>${P.charges.map(c=>`<div class="ln"><span>${c.name} ${c.percent}%</span><b>₹${Math.round(sub()*c.percent/100)}</b></div>`).join('')}<div class="ln"><h4>Total</h4><h4>₹${total()}</h4></div>
 <button class="go" data-act="pay">Proceed to payment</button> <button data-act="clear">Clear cart</button><p id="msg" role="alert"></p></aside></div>
 <button class="jump" data-act="sum">View summary: ${n} items, ₹${total()}</button>`;
 d.scrollTop=top;
}
function open(id){focus=id||'';if(!d.open)d.showModal();render();if(id)$(`[data-item="${id}"]`,d)?.scrollIntoView({block:'center'})}
function add(id,n){const q=(cart[id]||0)+n;if(q>0)cart[id]=Math.min(q,20);else delete cart[id];set(localStorage,'pm-cart',cart);render();say(n>0?'Added to cart':'Cart updated')}
d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
 if(x.add)add(x.add,+x.n);else if(x.remove)add(x.remove,-cart[x.remove]);else if(x.table){table=+x.table;render()}
 else if(x.act=='close')d.close();else if(x.act=='clear'){cart={};set(localStorage,'pm-cart',cart);render()}
 else if(x.act=='sum')$('#sum',d).scrollIntoView();
 else if(x.act=='pay')$('#msg',d).textContent=!count()?'Add at least one dish.':!table?'Choose a table first.':`Online payment is not active yet. No order was sent. Please show this summary to our staff.`};
const box=$('#offer .offer');
if(box&&offers.length){const w=document.createElement('div');w.className='pmoffers';w.innerHTML=items.filter(i=>i.offer).map(i=>`<div class="of" tabindex="0" data-o="${i.id}"><img src="assets/${i.img}.jpg" alt="${i.name}"><h4>${i.name}</h4><p>${price(i)}</p><small>Sample offer</small><button>ORDER NOW</button></div>`).join('');
 box.append(w);w.onclick=e=>{const c=e.target.closest('.of');if(c)open(c.dataset.o)};w.onkeydown=e=>{if(e.key=='Enter'&&e.target.dataset.o)open(e.target.dataset.o)}}
document.querySelectorAll('#food .card').forEach(c=>{const name=c.dataset.name||$('.card-title,h3,h5',c)?.textContent||'';
 const i=items.find(i=>!i.offer&&name.toLowerCase().includes(i.name.toLowerCase()));if(!i)return;
 const b=document.createElement('button');b.className='pmadd';b.textContent=`Add to cart, ₹${i.price}`;b.onclick=()=>{add(i.id,1);open(i.id)};($('.card-body',c)||c).append(b)});
render();
if(new URLSearchParams(location.search).has('order'))open();
})();
