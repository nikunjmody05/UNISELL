/* Unisell storefront: catalog, cart, wishlist, checkout simulation + GA4 events */
const $=s=>document.querySelector(s),inr=n=>'₹'+n.toLocaleString('en-IN'),page=document.body.dataset.page;
const G={phone:'<rect x="34" y="14" width="32" height="72" rx="7"/><path d="M45 21h10"/>',laptop:'<rect x="22" y="26" width="56" height="38" rx="4"/><path d="M12 72h76l-6 6H18z"/>',tablet:'<rect x="24" y="16" width="52" height="68" rx="6"/><circle cx="50" cy="77" r="2"/>',watch:'<rect x="34" y="32" width="32" height="36" rx="9"/><path d="M39 32l3-16h16l3 16M39 68l3 16h16l3-16"/>',speaker:'<rect x="34" y="16" width="32" height="68" rx="16"/><circle cx="50" cy="42" r="6"/><circle cx="50" cy="66" r="9"/>',shoe:'<path d="M12 62c10 0 14-8 18-20l12 8c6 4 14 6 24 8 10 2 14 6 14 14H12z"/><path d="M12 70h76"/>',jacket:'<path d="M36 18L14 32l8 20 8-4v36h40V48l8 4 8-20-22-14c-3 8-9 12-14 12s-11-4-14-12z"/><path d="M50 30v52"/>',tee:'<path d="M36 20L14 32l8 18 10-4v34h36V46l10 4 8-18-22-12c-3 6-8 9-14 9s-11-3-14-9z"/>',cap:'<path d="M22 62c0-24 12-38 30-38s26 14 26 38z"/><path d="M14 62h74c0 6-10 8-24 8H38c-14 0-24-2-24-8z"/>',bag:'<path d="M26 36h48l4 48H22z"/><path d="M38 36c0-14 24-14 24 0"/>',headphones:'<path d="M20 58V50a30 30 0 0160 0v8"/><rect x="14" y="54" width="14" height="26" rx="6"/><rect x="72" y="54" width="14" height="26" rx="6"/>',camera:'<rect x="12" y="30" width="76" height="48" rx="8"/><circle cx="50" cy="54" r="15"/><path d="M34 30l5-9h22l5 9"/>',glasses:'<circle cx="32" cy="54" r="16"/><circle cx="68" cy="54" r="16"/><path d="M48 52h4M16 50l-4-12M84 50l4-12"/>',bank:'<rect x="30" y="16" width="40" height="68" rx="8"/><path d="M42 30h16M42 40h16"/>',book:'<path d="M22 20h50a6 6 0 016 6v54H28a6 6 0 01-6-6z"/><path d="M22 74a6 6 0 016-6h50M36 34h28"/>',pen:'<path d="M70 18l12 12-44 44-16 4 4-16z"/><path d="M62 26l12 12"/>',lamp:'<path d="M34 20h32l10 30H24z"/><path d="M50 50v28M34 82h32"/>',chair:'<path d="M32 16h36v36H32z"/><path d="M28 52h44v10H28zM34 62v22M66 62v22"/>',calc:'<rect x="26" y="14" width="48" height="72" rx="7"/><rect x="34" y="22" width="32" height="14" rx="2"/><path d="M36 50h4M48 50h4M60 50h4M36 62h4M48 62h4M60 62h4M36 74h4M48 74h4M60 74h4"/>'};
const CATS={e:'Electronics',b:'Books',s:'Stationery',f:'Fashion',h:'Hostel & Furniture',a:'Accessories'},TY={b:'Buy',r:'Rent',x:'Exchange',d:'Donate'},COND=['New','Like new','Good','Fair'],HUE={e:215,b:30,s:160,f:10,h:270,a:190};
const SEL=['Aarav S.','Diya M.','Kabir P.','Ishita R.','Rohan K.','Meera J.','Vihaan T.','Anaya D.'],CAMP=['Somaiya Vidyavihar University','Mumbai University','IIT Bombay','NMIMS Mumbai','VJTI Mumbai','Symbiosis Pune'];
const TAIL={b:'Pickup on campus.',r:'Daily rental with pickup and return on campus.',x:'Open to an exchange.',d:'Free to a student who needs it.'};
/* sample listings: name|category|price|condition|type|glyph|wants */
const P=`Casio fx-991EX Calculator|e|900|2|b|calc
Dell Inspiron 15 Laptop|e|28000|2|b|laptop
boAt Rockerz Headphones|e|799|1|b|headphones
Redmi Pad Tablet|e|9500|2|b|tablet
Mi Power Bank 20000mAh|e|700|2|b|bank
Canon EOS 1500D Camera|e|400|2|r|camera
JBL Go Bluetooth Speaker|e|1100|2|b|speaker
Raspberry Pi 4 Kit|e|3500|1|x|bank|a good scientific calculator or an Arduino kit
Noise Smartwatch|e|1500|2|b|watch
Samsung Galaxy M31|e|8500|3|b|phone
Engineering Mathematics (B.S. Grewal)|b|250|2|b|book
Data Structures in C (Reema Thareja)|b|300|2|b|book
Operating System Concepts (Silberschatz)|b|400|2|b|book
Let Us C (Yashavant Kanetkar)|b|180|3|b|book
Concepts of Physics (H.C. Verma)|b|350|2|b|book
Organic Chemistry (Morrison and Boyd)|b|450|2|b|book
GATE CSE Previous Year Papers|b|15|2|r|book
Novel Bundle (5 books)|b|0|2|d|book
Semester 3 CSE Handwritten Notes|b|0|2|d|book
Introduction to Algorithms (CLRS)|b|600|2|x|book|a DBMS textbook
Drafter Mini Set|s|350|2|b|pen
Engineering Drawing Board|s|20|2|r|pen
Classmate Notebooks (Pack of 6)|s|220|0|b|book
Camlin Geometry Box|s|120|0|b|pen
Pilot V5 Pen Pack|s|150|0|b|pen
A3 Drawing Sheets (20)|s|180|0|b|book
Highlighter Set|s|90|0|b|pen
Sticky Notes Combo|s|110|0|b|book
Mini Whiteboard|s|250|1|b|book
Stapler and Punch Combo|s|140|2|b|pen
Sneakers (UK 9)|f|1800|2|b|shoe
Denim Jacket|f|1200|2|b|jacket
College Hoodie|f|700|1|b|jacket
Oversized Tee|f|350|2|b|tee
Lab Coat|f|200|2|b|tee
Formal Blazer|f|250|2|r|jacket
Running Shoes (UK 8)|f|1500|1|b|shoe
Baseball Cap|f|200|2|b|cap
Winter Jacket|f|0|2|d|jacket
Kurta Set|f|600|2|b|tee
Study Table Lamp|h|450|2|b|lamp
Foldable Study Chair|h|900|2|b|chair
Mini Fridge 90L|h|120|2|r|chair
Electric Kettle 1.2L|h|350|2|b|bank
Laundry Bag|h|150|1|b|bag
Single Mattress Topper|h|1100|2|b|chair
Extension Board 4-Socket|h|250|1|b|bank
Clip-on Desk Fan|h|500|2|b|lamp
Plastic Storage Rack|h|0|2|d|chair
Table Fan|h|800|2|x|lamp|an electric kettle
Backpack 30L|a|1200|2|b|bag
Sunglasses|a|400|1|b|glasses
Laptop Sleeve 15 inch|a|350|1|b|bag
Wired Earphones|a|200|0|b|headphones
Casio Wrist Watch|a|1500|2|b|watch
Leather Wallet|a|300|2|b|bag
Phone Stand|a|150|0|b|phone
Water Bottle 1L|a|300|0|b|bank
Cycle Lock|a|250|0|b|bank
Tote Bag|a|250|1|b|bag`.split('\n').map((r,id)=>{const[name,cat,price,c,type,g,wants]=r.split('|');return{id,name,cat,price:+price,cond:+c,type,g,wants,seller:SEL[id*3%8],campus:CAMP[id*7%CAMP.length],h:(HUE[cat]+id*13)%360,desc:`${COND[+c]} condition, listed by ${SEL[id*3%8]} at ${CAMP[id*7%CAMP.length]}. ${TAIL[type]}`}});
const art=(g,h)=>`<div class="art" style="--h:${h}"><svg viewBox="0 0 100 100" aria-hidden="true">${G[g]}</svg></div>`;
let cart=DB.cart.get().reduce((a,i)=>{const f=a.find(x=>x.name===i.name);f?f.qty+=i.qty||1:a.push({id:i.id,name:i.name,price:i.price,qty:i.qty||1,rent:i.rent});return a},[]);
let W=new Set(DB.wish.get());
const BASE=P.length,LS=[],O=DB.orders.get(),BK=DB.bookings.get(),V=()=>P.filter(p=>!p.rm);
LS.forEach(l=>P.push({...l,id:P.length}));
const sub=()=>cart.reduce((s,i)=>s+i.price*i.qty,0),items=()=>cart.map(i=>({item_name:i.name,price:i.price,quantity:i.qty}));
function save(){DB.cart.set(cart);sync();const n=cart.reduce((s,i)=>s+i.qty,0),c=$('#count');if(c){c.textContent=n;$('#cartlink').setAttribute('aria-label','Cart, '+n+' items')}}

/* shell: nav + footer */
const L=[['shop','Explore','products.html'],['sell','Sell','sell.html'],['messages','Messages','messages.html'],['wishlist','Saved','wishlist.html'],['orders','Orders','orders.html'],['login','Log in','login.html']];
const SRCH=`<input class="search" type="search" placeholder="Search" aria-label="Search listings" oninput="qs(this.value)" onkeydown="if(event.key=='Enter')location.href='products.html?q='+encodeURIComponent(this.value)">`;
document.body.insertAdjacentHTML('afterbegin',`<a class="skip" href="#main">Skip to content</a><nav aria-label="Main"><a class="logo" href="index.html">Unisell</a>${SRCH}<div class="links" id="links">${SRCH.replace('class="search"','class="search msearch"')}${L.map(l=>`<a class="l-${l[0]}${page==l[0]?' on':''}" href="${l[2]}"${page==l[0]?' aria-current="page"':''}>${l[1]}</a>`).join('')}</div><a id="cartlink" class="${page=='cart'?'on':''}" href="cart.html" aria-label="Cart">Cart<span id="count" class="cart-count">0</span></a><button class="icon" onclick="toggleDark()" aria-label="Toggle dark mode"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button class="icon burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="links" onclick="menu()"><svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg></button></nav>`);
document.body.insertAdjacentHTML('beforeend',`<footer><span>© 2026 Unisell. Built by <a href="https://github.com/nikunjmody05">Nikunj Mody</a>.</span><nav aria-label="Footer">${[...L,[0,'About','about.html'],[0,'Contact','contact.html'],[0,'How it works','how-it-works.html'],[0,'Safety','safety.html'],[0,'Help','help.html']].map(l=>`<a href="${l[2]}">${l[1]}</a>`).join('')}</nav></footer><div id="cbar" class="cbar" hidden></div><div class="toast" id="toast" role="status"></div>`);
function menu(o){const n=$('nav'),b=$('#burger');o=o===undefined?!n.classList.contains('open'):o;n.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}
addEventListener('keydown',e=>{if(e.key=='Escape'&&$('nav').classList.contains('open')){menu(false);$('#burger').focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('nav'))menu(false)});
addEventListener('error',()=>toast('Something went wrong. Please refresh and try again.'));
const mn=document.querySelector('main');if(mn){mn.id=mn.id||'main';mn.tabIndex=-1;$('.skip').href='#'+mn.id}
if(typeof AUTH!='undefined')AUTH.nav();
function foc(){const h=$('#view h1,#view h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800)}
function toggleDark(){const d=document.documentElement.classList.toggle('dark');DB.theme.set(d?'dark':'light')}

/* cards, cart, wishlist */
const pr=p=>p.type=='d'?'Free':p.type=='x'?'Exchange':inr(p.price)+(p.type=='r'?'/day':'');
const card=p=>`<article class="card"><div class="ph"><a href="product.html?id=${p.id}" aria-label="${p.name}">${pic(p)}</a><span class="badge">${TY[p.type]}</span><button class="heart${W.has(p.id)?' on':''}" aria-pressed="${W.has(p.id)}" aria-label="Save ${p.name}" onclick="wish(${p.id},this)">♥</button><button class="cmp${inC(p.id)?' on':''}" aria-pressed="${inC(p.id)}" aria-label="Compare ${p.name}" onclick="cmp(${p.id},this)">⇄</button></div><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><p class="sub">${COND[p.cond]} – ${p.campus}</p><div class="row"><b>${pr(p)}</b>${p.type=='b'?`<button class="btn sm" onclick="addToCart(${p.id},this)">Add to cart</button>`:`<a class="btn sm ghost" href="product.html?id=${p.id}">View</a>`}</div></article>`;
function addToCart(id,btn){const p=P[id],f=cart.find(i=>i.name==p.name);f?f.qty++:cart.push({id,name:p.name,price:p.price,qty:1});save();
 gtag('event','add_to_cart',{currency:'INR',value:p.price,items:[{item_name:p.name,item_category:CATS[p.cat],price:p.price,quantity:1}]});
 btn.textContent='Added ✓';setTimeout(()=>btn.textContent='Add to cart',1200);toast(p.name+' added to your cart')}
function wish(id,b){const on=!W.has(id);on?W.add(id):W.delete(id);DB.wish.set([...W]);sync();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);if(on)gtag('event','add_to_wishlist',{currency:'INR',value:P[id].price,items:[{item_name:P[id].name}]});if(S.saved)shop();if(page=='wishlist')wl()}

/* explore + smart search */
const S={cat:'all',type:'all',campus:'all',cond:'all',max:0,sort:'f',q:'',saved:false,w:[]};
function parse(q){const o={w:[]},T={rent:'r',rental:'r',rentals:'r',borrow:'r',exchange:'x',swap:'x',donate:'d',donation:'d',free:'d',buy:'b'},C={book:'b',books:'b',textbook:'b',textbooks:'b',stationery:'s',fashion:'f',clothes:'f',clothing:'f',hostel:'h',furniture:'h',electronics:'e',gadgets:'e',accessories:'a'},CP={somaiya:'Somaiya Vidyavihar University',vidyavihar:'Somaiya Vidyavihar University',iit:'IIT Bombay',nmims:'NMIMS Mumbai',vjti:'VJTI Mumbai',symbiosis:'Symbiosis Pune',pune:'Symbiosis Pune'},STOP='find a an the me show i need want looking for to near my campus on in at of with some any cheap second hand secondhand and please get that is are'.split(' ');
 q=q.toLowerCase().replace(/(?:under|below|less than|within|upto|up to|<)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*)\s*(k\b)?/,(m,n,k)=>{o.max=+n.replace(/,/g,'')*(k?1000:1);return' '}).replace(/like new/,()=>{o.cond=1;return' '}).replace(/mumbai university/,()=>{o.campus='Mumbai University';return' '});
 q.split(/[^a-z0-9]+/).filter(Boolean).forEach(w=>{if(T[w])o.type=T[w];else if(C[w])o.cat=C[w];else if(CP[w])o.campus=CP[w];else if(w=='new')o.cond=0;else if(w=='used')o.used=1;else if(!STOP.includes(w))o.w.push(w.length>3?w.replace(/s$/,''):w)});return o}
function qs(v){S.q=v.trim().toLowerCase();clearTimeout(qs.t);qs.t=setTimeout(()=>v.trim().length>2&&gtag('event','search',{search_term:v.trim()}),900);if(page=='shop')shop()}
function setF(k,v){S[k]=v;S.saved=false;shop()}
function bars(){const ch=(k,v,l,x)=>`<button class="chip" data-k="${k}" data-v="${v}" onclick="${x||`setF('${k}','${v}')`}">${l}</button>`,sel=(l,k,opts)=>`<select id="sel-${k}" style="margin-left:0" aria-label="${l}" onchange="setF('${k}',this.value=='all'?'all':isNaN(this.value)?this.value:+this.value)">${opts}</select>`;
 $('#b1').innerHTML=ch('cat','all','All')+Object.entries(CATS).map(([k,v])=>ch('cat',k,v)).join('');
 $('#b2').innerHTML=Object.entries(TY).map(([k,v])=>ch('type',k,v,`setF('type',S.type=='${k}'?'all':'${k}')`)).join('')+`<button class="chip" id="sv" onclick="S.saved=!S.saved;shop()">♥ Saved</button>`
 +sel('Campus','campus','<option value="all">All campuses</option>'+CAMP.map(c=>`<option>${c}</option>`).join(''))+sel('Condition','cond','<option value="all">Any condition</option>'+COND.map((c,i)=>`<option value="${i}">${c}</option>`).join(''))+sel('Maximum price','max',[0,500,1000,5000,20000].map(n=>`<option value="${n}">${n?'Under '+inr(n):'Any price'}</option>`).join(''))
 +`<select id="sel-sort" aria-label="Sort" onchange="S.sort=this.value;shop()"><option value="f">Featured</option><option value="new">Newest</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select>`}
function shop(){const g=$('#grid');if(!g)return;g.removeAttribute('aria-busy');const o=parse(S.q),m=o.max||S.max;
 let l=V().filter(p=>{const h=(p.name+' '+CATS[p.cat]+' '+TY[p.type]+' '+p.campus).toLowerCase();return(S.cat=='all'||p.cat==S.cat)&&(S.type=='all'||p.type==S.type)&&(S.campus=='all'||p.campus==S.campus)&&(S.cond=='all'||p.cond==S.cond)&&(!S.saved||W.has(p.id))&&(!m||p.price<=m)&&(!o.type||p.type==o.type)&&(!o.cat||p.cat==o.cat)&&(!o.campus||p.campus==o.campus)&&(o.cond==null||p.cond==o.cond)&&(!o.used||p.cond>0)&&o.w.every(w=>h.includes(w))&&S.w.every(w=>h.includes(w))});
 if(S.sort=='lo')l.sort((a,b)=>a.price-b.price);if(S.sort=='hi')l.sort((a,b)=>b.price-a.price);if(S.sort=='new')l.sort((a,b)=>b.id-a.id);
 g.innerHTML=l.map(card).join('')||`<p class="empty">${S.saved?'You haven’t saved anything yet. Tap the heart on a listing to save it.':'No listings match. Try fewer words or clear the filters.'}</p>`;
 $('#n').textContent=l.length+' listings';
 $('#hint').textContent=S.q?'Understood: '+[o.w.join(' '),CATS[o.cat],TY[o.type],o.cond!=null?COND[o.cond]:o.used?'used':'',o.max?'under '+inr(o.max):'',o.campus].filter(Boolean).join(', '):'';
 document.querySelectorAll('.chip[data-k]').forEach(c=>{const on=!S.saved&&S[c.dataset.k]==c.dataset.v;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});$('#sv').classList.toggle('on',S.saved);$('#sv').setAttribute('aria-pressed',S.saved);['campus','cond','max','sort'].forEach(k=>{const e=$('#sel-'+k);if(e&&k=='max'&&S.max&&![...e.options].some(x=>x.value==S.max))e.add(new Option('Under '+inr(S.max),S.max));if(e)e.value=S[k]})}

/* product page */
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10),addD=(s,n)=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()+n);return iso(d)},fd=s=>new Date(s+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'}),nd=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5)+1;
function taken(id){const o=BK.filter(b=>b.id==id).concat(cart.filter(i=>i.id==id&&i.rent).map(i=>i.rent));if(id<BASE&&P[id].type=='r'){const s=addD(iso(new Date()),id%5+2);o.push({from:s,to:addD(s,2)})}return o.sort((a,b)=>a.from<b.from?-1:1)}
function rent(id){const p=P[id],a=$('#d1').value,b=$('#d2').value,m=$('#rentMsg'),td=iso(new Date());
 if(!a||!b)return m.textContent='Choose a start and an end date.';
 if(a<td)return m.textContent='The start date can’t be in the past.';
 if(b<a)return m.textContent='The end date must be on or after the start date.';
 const d=nd(a,b);if(d>30)return m.textContent='Rentals can be up to 30 days.';
 const hit=taken(id).find(x=>a<=x.to&&x.from<=b);if(hit)return m.textContent=`Not available: booked ${fd(hit.from)} to ${fd(hit.to)}. Choose other dates.`;
 cart.push({id,name:`${p.name} (rental ${fd(a)} to ${fd(b)})`,price:p.price*d,qty:1,rent:{from:a,to:b}});save();
 gtag('event','rent_product',{item_name:p.name,days:d});gtag('event','add_to_cart',{currency:'INR',value:p.price*d,items:[{item_name:p.name,item_variant:'rental',price:p.price*d,quantity:1}]});
 m.textContent='';$('#rentBk').textContent='Already booked: '+taken(id).map(x=>fd(x.from)+' to '+fd(x.to)).join(', ');toast('Rental added to your cart')}
function req(id,ev,m){gtag('event',ev,{item_name:P[id].name});toast(m)}
function pdp(){const p=P[+new URLSearchParams(location.search).get('id')],v=$('#view');
 if(!p||p.rm){v.innerHTML=`<h1>Listing not found</h1><p class="empty">This listing may have been removed. <a href="products.html">Back to Explore</a>.</p>`;return}
 document.title=un(p.name)+' – Unisell';const pv=DB.viewed.get(),rvw=pv.filter(x=>x!=p.id).map(i=>P[i]).filter(q=>q&&!q.rm).slice(0,4);DB.viewed.set([p.id,...pv.filter(x=>x!=p.id)].slice(0,8));gtag('event','view_item',{currency:'INR',value:p.price,items:[{item_name:p.name,item_category:CATS[p.cat],price:p.price}]});
 const td=iso(new Date()),bk=p.type=='r'?(taken(p.id).length?'Already booked: '+taken(p.id).map(x=>fd(x.from)+' to '+fd(x.to)).join(', '):'Available to book now'):'';const act={b:`<button class="btn" onclick="addToCart(${p.id},this)">Add to cart</button>`,r:`<div class="dates"><div><label for="d1">From</label><input class="f" type="date" id="d1" min="${td}" value="${td}"></div><div><label for="d2">To</label><input class="f" type="date" id="d2" min="${td}" value="${addD(td,2)}"></div></div><button class="btn" onclick="rent(${p.id})">Rent</button><p class="sub" id="rentBk" style="flex-basis:100%">${bk}</p><p class="err" id="rentMsg" role="alert" style="flex-basis:100%;margin:0"></p>`,x:`<button class="btn" onclick="openMsg(${p.id},'exchange_request')">Request exchange</button>`,d:`<button class="btn" onclick="openMsg(${p.id},'donation_request')">Request this item</button>`}[p.type];
 v.innerHTML=`<p class="crumb"><a href="products.html">Explore</a> / <a href="products.html#${p.cat}">${CATS[p.cat]}</a></p><div class="pdp"><div>${pic(p)}${p.photos&&p.photos.length>1?`<div class="thumbs">${p.photos.map((u,k)=>`<button aria-label="Show photo ${k+1}" onclick="this.closest('.pdp').querySelector('.art img').src='${u}'"><img src="${u}" alt=""></button>`).join('')}</div>`:''}</div><div><span class="badge">${TY[p.type]}</span><h1>${p.name}</h1><p class="price">${pr(p)}</p><p class="mute">${p.desc}</p><div class="facts"><p><span>Condition</span>${COND[p.cond]}</p><p><span>Category</span>${CATS[p.cat]}</p><p><span>Campus</span>${p.campus}</p><p><span>Seller</span><a class="link" href="${p.sid?'seller.html?u='+p.sid:'seller.html?s='+encodeURIComponent(p.seller)}">${p.seller}</a>${p.sample?' (sample)':''}</p>${p.type=='r'?`<p><span>Refundable deposit</span>${inr(p.price*5)}</p>`:''}${p.wants?`<p><span>Looking for</span>${p.wants}</p>`:''}</div><div class="act">${act}${p.sample||p.mine?'':`<button class="btn ghost" onclick="openMsg(${p.id},'text')">Message seller</button>`}<button class="chip" onclick="wish(${p.id},this);this.textContent=W.has(${p.id})?'♥ Saved':'♡ Save'">${W.has(p.id)?'♥ Saved':'♡ Save'}</button></div><div id="composer" hidden style="margin-top:18px"></div><p class="sub" style="margin-top:18px">${p.sample?'Sample listing: messages and requests work on real listings.':'Messages are private between you and the seller.'}</p></div></div><div class="sec"><h2>Similar listings</h2><div class="grid" style="margin-top:24px">${sim(p).map(card).join('')}</div></div>${rvw.length?`<div class="sec"><h2>Recently viewed</h2><div class="grid" style="margin-top:24px">${rvw.map(card).join('')}</div></div>`:''}`}

/* cart + checkout */
let dm='pickup';const ship=()=>dm=='delivery'&&cart.length&&sub()<5000?99:0;
function cartView(){const v=$('#view');
 if(!cart.length){v.innerHTML=`<h1>Your cart</h1><p class="empty">Your cart is empty. <a href="products.html">Browse the shop</a>.</p>`;return}
 const s=sub(),left=5000-s;
 v.innerHTML=`<h1>Your cart</h1><div class="split"><div>${cart.map((it,i)=>{const p=P[it.id]||V().find(x=>x.name==it.name)||P[0];return `<div class="line">${pic(p)}<div><h3>${it.name}</h3><p class="sub">${inr(it.price)}</p><button class="link" onclick="del(${i})">Remove</button></div>${it.rent?'<span class="sub">Rental</span>':`<div class="qty"><button aria-label="Decrease quantity" onclick="qty(${i},-1)">−</button><span>${it.qty}</span><button aria-label="Increase quantity" onclick="qty(${i},1)">+</button></div>`}<b>${inr(it.price*it.qty)}</b></div>`}).join('')}</div>
 <aside class="sum"><h3>Order summary</h3><div class="ship"><i style="width:${Math.min(100,s/50)}%"></i></div><p class="sub" style="display:block;margin:0">${left>0?`Add ${inr(left)} more for free home delivery`:'Home delivery is free on this order'}</p><p><span>Subtotal</span><span>${inr(s)}</span></p><p><span>Delivery</span><span class="sub">Pickup free, home ₹99</span></p><p class="tot"><span>Estimated total</span><span>${inr(s)}</span></p><button class="btn" onclick="checkout()">Checkout</button></aside></div>`}
function qty(i,d){cart[i].qty=Math.max(1,cart[i].qty+d);save();cartView()}
function del(i){cart.splice(i,1);save();cartView()}
let method='upi';
function checkout(){if(!UID){$('#view').innerHTML='<h1>Log in to check out</h1><p class="empty">Your cart is saved. Log in or sign up with your student email to place your order.</p><a class="btn" href="login.html">Log in or sign up</a>';foc();return}dm='pickup';const t=sub()+ship();
 $('#view').innerHTML=`<h1>Checkout</h1><div class="split"><div><h3>Get your order</h3><div class="seg" style="margin:12px 0 4px"><button class="chip on" id="d-pickup" aria-pressed="true" onclick="setDm('pickup')">Campus pickup (free)</button><button class="chip" id="d-delivery" aria-pressed="false" onclick="setDm('delivery')">Home delivery</button></div><div id="pickBox"><label for="pickSel">Pickup point</label><select class="f" id="pickSel" style="margin:0">${CAMP.map(c=>`<option>${c}</option>`).join('')}</select></div><div id="delBox" hidden><label for="addr">Delivery address</label><textarea class="f" id="addr" rows="3" placeholder="House, street, area, city, PIN"></textarea></div>${PAYMENTS=='razorpay'?'<h3 style="margin-top:28px">Payment</h3><p class="sub" style="margin-top:8px">You’ll pay securely in a Razorpay window with UPI, card or netbanking. Unisell never sees your card details.</p>':`<h3 style="margin-top:28px">Payment method</h3><div class="seg" style="margin-top:12px"><button class="chip on" id="m-upi" onclick="pm('upi')">UPI</button><button class="chip" id="m-card" onclick="pm('card')">Debit / credit card</button></div>
 <div id="upiBox"><label for="upiInput">UPI ID or mobile number</label><input class="f" id="upiInput" placeholder="name@bank or 9XXXXXXXXX" autocomplete="off"></div>
 <div id="cardBox" hidden><label for="cardNumber">Card number</label><input class="f" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" inputmode="numeric" oninput="this.value=this.value.replace(/\\D/g,'').replace(/(.{4})/g,'$1 ').trim()"><div class="two"><div><label for="cardExpiry">Expiry</label><input class="f" id="cardExpiry" placeholder="MM/YY" maxlength="5" inputmode="numeric" oninput="this.value=this.value.replace(/\\D/g,'').replace(/^(\\d{2})(\\d)/,'$1/$2')"></div><div><label for="cardCVV">CVV</label><input class="f" id="cardCVV" type="password" maxlength="3" inputmode="numeric" placeholder="•••"></div></div><label for="cardName">Name on card</label><input class="f" id="cardName" autocomplete="cc-name"></div>
 `}
 <p class="err" id="payError" role="alert"></p><button class="btn" style="width:100%" id="payBtn" onclick="payNow()">Pay ${inr(t)}</button><div class="spin" id="payLoader"></div><p class="sub" style="margin-top:14px">${PAYMENTS=='razorpay'?'Test mode: no real money moves. Use Razorpay’s test payment details.':'This is a demo. No real payment is taken, so don’t enter real card details.'}</p></div>
 <aside class="sum"><h3>Order summary</h3>${cart.map(i=>`<p><span>${i.name} × ${i.qty}</span><span>${inr(i.price*i.qty)}</span></p>`).join('')}<p><span>Delivery</span><span id="dl">Free</span></p><p class="tot"><span>Total</span><span id="tot">${inr(t)}</span></p></aside></div>`;
 method='upi';foc();gtag('event','begin_checkout',{currency:'INR',value:sub(),items:items()})}
function setDm(m){dm=m;$('#pickBox').hidden=m!='pickup';$('#delBox').hidden=m!='delivery';['pickup','delivery'].forEach(k=>{const b=$('#d-'+k);b.classList.toggle('on',k==m);b.setAttribute('aria-pressed',k==m)});$('#dl').textContent=ship()?inr(ship()):'Free';$('#tot').textContent=inr(sub()+ship());$('#payBtn').textContent='Pay '+inr(sub()+ship())}
function pm(m){method=m;$('#upiBox').hidden=m!='upi';$('#cardBox').hidden=m!='card';$('#m-upi').classList.toggle('on',m=='upi');$('#m-card').classList.toggle('on',m=='card');$('#payError').textContent=''}
function payNow(){const e=$('#payError');e.textContent='';
 const fu=dm=='pickup'?{mode:'Campus pickup',detail:$('#pickSel').value}:{mode:'Home delivery',detail:$('#addr').value.trim()};if(dm=='delivery'&&fu.detail.length<10)return e.textContent='Enter your delivery address (at least 10 characters).';
 if(PAYMENTS=='razorpay')return rzpPay(fu);
 if(method=='upi'){const u=$('#upiInput').value.trim();if(!/^[\w.-]+@[\w.-]+$/.test(u)&&!/^[6-9]\d{9}$/.test(u))return e.textContent='Enter a valid UPI ID (name@bank) or a 10-digit mobile number.'}
 else{if($('#cardNumber').value.replace(/\s/g,'').length!=16)return e.textContent='Enter a 16-digit card number.';
  if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test($('#cardExpiry').value))return e.textContent='Enter the expiry as MM/YY.';
  if($('#cardCVV').value.length!=3)return e.textContent='Enter the 3-digit CVV.';
  if($('#cardName').value.trim().length<3)return e.textContent='Enter the name on the card.'}
 $('#payLoader').style.display='block';$('#payBtn').disabled=true;
 gtag('event','add_payment_info',{currency:'INR',value:sub(),payment_type:method,items:items()});
 setTimeout(async()=>{const its=items(),lines=cart.map(i=>i.rent?{id:i.id,qty:1,from:i.rent.from,to:i.rent.to}:{id:i.id,qty:i.qty});
  const r=await sb.rpc('place_order',{p_items:lines,p_mode:fu.mode,p_detail:fu.detail,p_method:method});
  if(r.error){console.error(r.error);$('#payLoader').style.display='none';$('#payBtn').disabled=false;$('#payError').textContent=orderErr(r.error);return}
  const id=r.data.id,t=+r.data.total;
  gtag('event','purchase',{transaction_id:id,currency:'INR',value:t,shipping:+r.data.shipping,items:its});
  cart.filter(i=>i.rent).forEach(i=>BK.push({id:i.id,from:i.rent.from,to:i.rent.to}));
  cart=[];save();
  $('#view').innerHTML=`<div class="done"><span class="tick">✓</span><h1>Order confirmed</h1><p class="mute">Order ${id} for ${inr(t)} is confirmed and saved to your account.</p><div class="act" style="justify-content:center"><a class="btn" href="orders.html">View your orders</a><a class="btn ghost" href="products.html">Continue shopping</a></div></div>`;foc()},1200)}

/* contact */
function sendMsg(f){const ok=[...f.elements].filter(x=>x.required).every(x=>x.value.trim());
 if(!ok||!/\S+@\S+\.\S+/.test(f.email.value))return $('#msg').textContent='Fill in your name, a valid email and a message.';
 gtag('event','generate_lead',{method:'contact_form'});f.outerHTML='<p class="prose" style="color:var(--blue);font-size:19px">Thanks. We’ve received your message and will reply within one working day.</p>'}

/* sell flow */
const LF={s:0,type:'b',name:'',cat:'e',desc:'',cond:2,price:'',wants:'',campus:CAMP[0],edit:null,files:[],keep:[],orig:[]},ST=['Type','Details','Condition and price','Campus','Photos','Preview'],SELLT={b:'Sell',r:'Rent out',x:'Exchange',d:'Donate'};
function sell(msg){const v=$('#view'),s=LF.s,o=(arr,cur)=>arr.map(([k,t])=>`<option value="${k}"${cur==k?' selected':''}>${t}</option>`).join('');let b='';
 if(s==0)b=`<div class="seg" style="margin-top:18px">${Object.entries(SELLT).map(([k,t])=>`<button class="chip${LF.type==k?' on':''}" onclick="LF.type='${k}';sell()">${t}</button>`).join('')}</div>`;
 if(s==1)b=`<label for="f-name">Item name</label><input class="f" id="f-name" value="${esc(LF.name)}" placeholder="e.g. Casio fx-991EX Calculator"><label for="f-cat">Category</label><select class="f" id="f-cat" style="margin:0">${o(Object.entries(CATS),LF.cat)}</select><label for="f-desc">Description (optional)</label><textarea class="f" id="f-desc" rows="3">${esc(LF.desc)}</textarea>`;
 if(s==2)b=`<label for="f-cond">Condition</label><select class="f" id="f-cond" style="margin:0">${o(COND.map((c,i)=>[i,c]),LF.cond)}</select>${LF.type=='d'?'':`<label for="f-price">${LF.type=='r'?'Price per day (₹)':LF.type=='x'?'Estimated value (₹)':'Price (₹)'}</label><input class="f" id="f-price" type="number" min="1" value="${LF.price}">`}${LF.type=='x'?`<label for="f-wants">What do you want in exchange?</label><input class="f" id="f-wants" value="${esc(LF.wants)}">`:''}`;
 if(s==3)b=`<label for="f-camp">Pickup campus</label><select class="f" id="f-camp" style="margin:0">${o(CAMP.map(c=>[c,c]),LF.campus)}</select>`;
 if(s==4)b=`<label for="f-files">Photos (optional, up to 3)</label><input type="file" id="f-files" accept="image/jpeg,image/png,image/webp" multiple onchange="pick(this)"><p class="sub" style="margin-top:8px">JPG, PNG or WebP, up to 5 MB each.</p><div class="thumbs" id="thumbs">${thumbs()}</div>`;
 if(s==5)b=`<div class="pdp" style="margin-top:22px">${prevPic()}<div><span class="badge">${TY[LF.type]}</span><h2 style="margin:10px 0">${esc(LF.name)}</h2><p class="price">${LF.type=='d'?'Free':LF.type=='x'?'Exchange':inr(+LF.price)+(LF.type=='r'?'/day':'')}</p><div class="facts"><p><span>Category</span>${CATS[LF.cat]}</p><p><span>Condition</span>${COND[LF.cond]}</p><p><span>Campus</span>${LF.campus}</p>${LF.wants?`<p><span>Looking for</span>${esc(LF.wants)}</p>`:''}</div></div></div>`;
 v.innerHTML=`<h1>${LF.edit!=null?'Edit listing':'Create a listing'}</h1><p class="sub">Your listing will be visible to everyone on Unisell.</p><div class="ship" style="margin:22px 0 6px"><i style="width:${Math.round((s+1)*100/6)}%"></i></div><p class="sub">Step ${s+1} of 6: ${ST[s]}</p><div style="max-width:560px">${b}<p class="err" id="err" role="alert">${msg||''}</p><div class="act">${s?`<button class="btn ghost" onclick="LF.s--;sell();foc()">Back</button>`:''}<button class="btn" onclick="${s==5?'publish()':'nx()'}">${s==5?(LF.edit!=null?'Save changes':'Publish listing'):'Continue'}</button></div></div>`}
const sg=()=>({e:'laptop',b:'book',s:'pen',f:'tee',h:'lamp',a:'bag'})[LF.cat];
function nx(){const s=LF.s,i=id=>$('#'+id)&&$('#'+id).value.trim();
 if(s==1){LF.name=i('f-name');LF.cat=i('f-cat');LF.desc=i('f-desc');if(LF.name.length<3)return sell('Enter an item name of at least 3 characters.')}
 if(s==2){LF.cond=+i('f-cond');if(LF.type!='d'){LF.price=i('f-price');if(!(+LF.price>0))return sell('Enter a price greater than 0.')}if(LF.type=='x'){LF.wants=i('f-wants');if(LF.wants.length<3)return sell('Say what you would like in exchange.')}}
 if(s==3)LF.campus=i('f-camp');
 LF.s++;sell();foc()}
async function sellGate(){const v=$('#view'),m=(h,t,l,href)=>{v.innerHTML=`<h1>${h}</h1><p class="empty">${t}</p><a class="btn" href="${href}">${l}</a>`;return false};
 if(typeof sb=='undefined'||!sb)return m('Selling is unavailable','We couldn’t reach the sign-in service. Please refresh and try again.','Refresh','sell.html');
 const u=await AUTH.user();if(!u)return m('Log in to sell','Create a free account with your student email to list items on Unisell.','Log in or sign up','login.html');
 const{data:p}=await sb.from('profiles').select('full_name,verified').eq('id',u.id).single();
 if(!p||!p.verified)return m('Confirm your email first','Open the confirmation link we emailed you, then come back to list your item.','Go to your profile','profile.html');
 SELLER={id:u.id,name:(p.full_name||'').trim()||u.email.split('@')[0]};return true}
async function sellInit(){if(!await sellGate())return;const ed=new URLSearchParams(location.search).get('edit'),q=P[ed];
 if(q&&q.mine&&!q.rm)Object.assign(LF,{s:1,type:q.type,name:un(q.name),cat:q.cat,desc:un(q.desc),cond:q.cond,price:q.price||'',wants:un(q.wants),campus:un(q.campus),edit:+ed,keep:[...q.photos],orig:[...q.photos],files:[]});sell()}
function thumbs(){return LF.keep.map((u,k)=>`<div class="th"><img src="${u}" alt="Photo ${k+1}"><button class="x" aria-label="Remove photo" onclick="rmPhoto('keep',${k})">×</button></div>`).join('')+LF.files.map((f,k)=>`<div class="th"><img src="${URL.createObjectURL(f)}" alt="New photo ${k+1}"><button class="x" aria-label="Remove photo" onclick="rmPhoto('files',${k})">×</button></div>`).join('')}
function rmPhoto(a,k){LF[a].splice(k,1);$('#thumbs').innerHTML=thumbs()}
function pick(inp){const OK=['image/jpeg','image/png','image/webp'];let m='';for(const f of inp.files){if(LF.keep.length+LF.files.length>=3){m='You can add up to 3 photos.';break}if(!OK.includes(f.type)){m='Only JPG, PNG or WebP photos are allowed.';continue}if(f.size>5242880){m='Each photo must be under 5 MB.';continue}LF.files.push(f)}inp.value='';$('#thumbs').innerHTML=thumbs();$('#err').textContent=m}
const prevPic=()=>{const u=LF.keep[0]||(LF.files[0]&&URL.createObjectURL(LF.files[0]));return u?`<div class="art has-img"><img src="${u}" alt=""></div>`:art(sg(),HUE[LF.cat])};
async function publish(){const e=LF.edit!=null,btn=document.querySelector('.act .btn:last-child');btn.disabled=true;btn.textContent='Saving…';
 try{const urls=[...LF.keep],B=sb.storage.from('listing-photos'),EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
  for(const f of LF.files){const path=`${SELLER.id}/${crypto.randomUUID?crypto.randomUUID():Date.now()+Math.random().toString(36).slice(2)}.${EXT[f.type]}`,up=await B.upload(path,f,{contentType:f.type});if(up.error)throw up.error;urls.push(B.getPublicUrl(path).data.publicUrl)}
  const f={name:LF.name,category:LF.cat,price:LF.type=='d'?0:+LF.price,cond:LF.cond,type:LF.type,glyph:sg(),wants:LF.type=='x'?LF.wants:'',campus:LF.campus,description:LF.desc||`${COND[LF.cond]} condition, listed by ${SELLER.name} at ${LF.campus}. ${TAIL[LF.type]}`,photos:urls};
  const res=e?await sb.from('listings').update(f).eq('id',LF.edit).select('*').single():await sb.from('listings').insert({...f,seller_id:SELLER.id,seller_name:SELLER.name,hue:Date.now()%360}).select('*').single();
  if(res.error)throw res.error;const row=res.data;P[row.id]=mapRow(row);
  const gone=LF.orig.filter(u=>!urls.includes(u));if(gone.length)B.remove(gone.map(u=>u.split('/listing-photos/')[1]));
  if(!e)gtag('event','create_listing',{item_name:LF.name,item_category:CATS[LF.cat],listing_type:LF.type});
  Object.assign(LF,{s:0,name:'',desc:'',price:'',wants:'',edit:null,files:[],keep:[],orig:[]});
  $('#view').innerHTML=`<div class="done"><span class="tick">✓</span><h1>${e?'Listing updated':'Listing published'}</h1><p class="mute">${e?'Your changes are saved.':'It now appears in Explore for everyone.'}</p><div class="act" style="justify-content:center"><a class="btn" href="product.html?id=${row.id}">View listing</a><a class="btn ghost" href="seller.html?s=You">Manage your listings</a><a class="btn ghost" href="sell.html">List another</a></div></div>`;foc()
 }catch(err){sell(/row-level security/i.test(err.message||'')?'Your account must be verified to sell.':'Could not save your listing. '+(err.message||'Please try again.'))}}

/* seller profile + dashboard */
function sellerPg(){const q=new URLSearchParams(location.search),n=q.get('s')||'',u=q.get('u'),me=n=='You'||(!!u&&u==UID),v=$('#view');
 if(me&&!UID){v.innerHTML=`<h1>Your listings</h1><p class="empty"><a href="login.html">Log in</a> to see and manage your listings.</p>`;return}
 const l=V().filter(p=>me?p.mine:u?p.sid==u:p.seller==esc(n));
 if(!l.length&&!me){v.innerHTML=`<h1>Seller not found</h1><p class="empty"><a href="products.html">Back to Explore</a></p>`;return}
 const nm=me?'Your listings':l[0].seller,t=[...new Set(l.map(p=>TY[p.type]))].join(', ');
 v.innerHTML=`<div class="row" style="justify-content:flex-start;gap:20px"><div class="av">${me?'Y':nm[0]}</div><div><span class="badge">${me?'Your account':l[0].sample?'Sample seller':'Verified student'}</span><h1 style="margin-top:6px">${nm}</h1></div></div>
 <div class="facts" style="max-width:520px"><p><span>Campus</span>${l[0]?l[0].campus:'Not set'}</p><p><span>Active listings</span>${l.length}</p><p><span>Offers</span>${t||'None yet'}</p></div>
 <p class="sub">${me?'Visible to everyone on Unisell.':l[0].sample?'This seller is sample data.':'Seller identity is confirmed by a university email.'}</p>
 ${l.length?`<div class="grid" style="margin-top:36px">${l.map(p=>`<div>${card(p)}${me?`<p class="act" style="gap:18px;margin-top:10px"><a class="link" href="sell.html?edit=${p.id}">Edit</a><button class="link" onclick="unlist(${p.id})">Unlist</button></p>`:''}</div>`).join('')}</div>`:`<p class="empty">You haven’t listed anything yet. <a href="sell.html">Create your first listing</a>.</p>`}`}
async function unlist(id){const r=await sb.from('listings').update({removed:true}).eq('id',id).select('id');if(r.error){console.error(r.error);return toast('Could not remove it: '+(r.error.message||'please try again').slice(0,70))}if(!r.data||!r.data.length)return toast('Could not remove it: you can only unlist your own listings');P[id].rm=1;sellerPg();toast('Listing removed')}

/* saved + orders */
function wl(){const l=V().filter(p=>W.has(p.id));$('#view').innerHTML=`<div class="row"><h1>Saved</h1><span class="sub">${l.length} saved</span></div>`+(l.length?`<div class="grid" style="margin-top:36px">${l.map(card).join('')}</div>`:`<p class="empty">Nothing saved yet. Tap the heart on any listing to keep it here. <a href="products.html">Explore listings</a>.</p>`)}
/* recommendations (simple rules, not AI), compare, order tracker */
const inC=id=>DB.compare.get().includes(id);
const sim=p=>V().filter(x=>x.cat==p.cat&&x.id!=p.id).sort((a,b)=>(a.type!=p.type)-(b.type!=p.type)||Math.abs(a.price-p.price)-Math.abs(b.price-p.price)).slice(0,4);
function recs(n){const w={},t={},add=(p,x)=>{if(p&&!p.rm){w[p.cat]=(w[p.cat]||0)+x;t[p.type]=(t[p.type]||0)+x}},seen=new Set(DB.viewed.get());DB.viewed.get().forEach(i=>add(P[i],1));[...W].forEach(i=>add(P[i],2));cart.forEach(i=>add(P[i.id],2));
 return V().filter(p=>!seen.has(p.id)&&!W.has(p.id)&&!p.mine&&w[p.cat]).sort((a,b)=>(w[b.cat]+.5*(t[b.type]||0))-(w[a.cat]+.5*(t[a.type]||0))||a.id-b.id).slice(0,n)}
function cmp(id,b){let l=DB.compare.get();if(l.includes(id))l=l.filter(x=>x!=id);else{if(l.length>=3)return toast('You can compare up to 3 listings');l.push(id)}DB.compare.set(l);if(b){b.classList.toggle('on',l.includes(id));b.setAttribute('aria-pressed',l.includes(id))}cbar()}
function cbar(){const l=DB.compare.get(),e=$('#cbar');e.hidden=!l.length;e.innerHTML=`<a href="compare.html">Compare ${l.length} listing${l.length>1?'s':''}</a><button class="link" onclick="DB.compare.set([]);cbar();document.querySelectorAll('.cmp').forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed',false)})">Clear</button>`}
function cmpPg(){const l=DB.compare.get().map(i=>P[i]).filter(p=>p&&!p.rm);$('#view').innerHTML=`<div class="row"><h1>Compare</h1><span class="sub">${l.length} of 3</span></div>`+(l.length?`<div style="overflow-x:auto;margin-top:32px"><table class="cmp-t"><tr><th></th>${l.map(p=>`<td>${pic(p)}<h3><a href="product.html?id=${p.id}">${p.name}</a></h3><button class="link" onclick="cmp(${p.id});cmpPg()">Remove</button></td>`).join('')}</tr>${[['Type',p=>TY[p.type]],['Price',pr],['Condition',p=>COND[p.cond]],['Category',p=>CATS[p.cat]],['Campus',p=>p.campus],['Seller',p=>p.seller]].map(([k,f])=>`<tr><th scope="row">${k}</th>${l.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`).join('')}</table></div>`:`<p class="empty">Nothing to compare yet. Use the ⇄ button on any listing to add up to 3. <a href="products.html">Explore listings</a>.</p>`)}
const stage=o=>{const m=(Date.now()-o.date)/6e4,hd=o.fu&&o.fu.mode=='Home delivery';return{s:['Confirmed','Preparing',hd?'Out for delivery':'Ready for pickup','Completed'],i:m<1?0:m<3?1:m<6?2:3}};
function ord(){ord.sig=O.map(o=>stage(o).i).join();if(!UID){$('#view').innerHTML='<h1>Your orders</h1><p class="empty"><a href="login.html">Log in</a> to see your orders.</p>';return}$('#view').innerHTML=`<h1>Your orders</h1><p class="sub">Your orders are saved to your account. The status advances every few minutes to demonstrate the flow.</p>`+(O.length?O.map(o=>{const{s,i}=stage(o);return `<div class="ord"><div class="row"><b>${o.id}</b><span class="badge">${s[i]}</span></div><p class="sub">${new Date(o.date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}, paid by ${o.method.toUpperCase()}${o.fu?`, ${o.fu.mode}: ${o.fu.detail}`:''}</p><ol class="trk" aria-label="Order progress">${s.map((x,k)=>`<li class="${k<=i?'on':''}"${k==i?' aria-current="step"':''}>${x}</li>`).join('')}</ol>${o.items.map(t=>`<p class="row"><span>${t.name} × ${t.qty}</span><span>${inr(t.price*t.qty)}</span></p>${canRev(o,t)?`<p><button class="link" onclick="openReview('${o.id}',${t.lid})">Leave a review</button></p>`:''}`).join('')}<p class="row" style="margin-top:6px"><b>Total</b><b>${inr(o.total)}</b></p></div>`}).join(''):`<p class="empty">No orders yet. <a href="products.html">Explore listings</a> and check out to see your order here.</p>`)}
setInterval(()=>{if(page=='orders'&&O.map(o=>stage(o).i).join()!=ord.sig)ord()},15000);

/* listings: loaded from Supabase; the embedded copy above is the offline fallback */
P.forEach(p=>p.sample=1);
let UID=null,SELLER=null;
const SBP=SB_URL+'/storage/v1/object/public/listing-photos/',esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),un=s=>String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
/* every text field from the database is escaped here, so nothing a user types can run as code */
const mapRow=r=>({id:r.id,name:esc(r.name),cat:r.category,price:+r.price,cond:r.cond,type:r.type,g:G[r.glyph]?r.glyph:'bag',wants:esc(r.wants),seller:esc(r.seller_name),campus:esc(r.campus),h:+r.hue||210,desc:esc(r.description),rm:r.removed,sid:r.seller_id,sample:!!r.is_sample,mine:!!UID&&r.seller_id===UID,photos:(r.photos||[]).filter(u=>typeof u=='string'&&u.startsWith(SBP)&&!/["'<>\s]/.test(u))});
const pic=p=>p.photos&&p.photos[0]?`<div class="art has-img"><img src="${p.photos[0]}" alt="${p.name}" loading="lazy"></div>`:art(p.g,p.h);
const NEED=['home','shop','product','seller','wishlist','compare','cart','sell','orders','messages','admin'];
async function loadListings(){if(typeof sb=='undefined'||!sb)return false;
 try{const au=await AUTH.user();UID=au?au.id:null;const{data,error}=await Promise.race([sb.from('listings').select('*').order('id'),new Promise((_,x)=>setTimeout(()=>x(new Error('timeout')),5000))]);
  if(error||!data||!data.length)return false;const seen=new Set();
  data.forEach(r=>{seen.add(r.id);P[r.id]=mapRow(r)});
  for(let k=0;k<BASE;k++)if(!seen.has(k)&&P[k])P[k].rm=1;return true}catch(e){return false}}

/* chat between buyers and sellers (messages are plain text, escaped when shown) */
const setMsgBadge=n=>{const a=document.querySelector('nav .l-messages');if(a)a.innerHTML='Messages'+(n?`<span class="cart-count">${n}</span>`:'')};
const CH={conv:[],msgs:[],open:null,names:{},blocked:new Set()},ouid=x=>x.buyer_id===UID?x.seller_id:x.buyer_id;
const chatErr=e=>{const m=e.message||'';return /verify_required/.test(m)?'Please confirm your email first.':/own_listing/.test(m)?'This is your own listing.':/rate_limited/.test(m)?'You’re sending messages too quickly. Wait a minute and try again.':/too_many_chats/.test(m)?'You’ve started too many conversations today.':/listing_unavailable/.test(m)?'This listing is no longer available.':/bad_kind/.test(m)?'That request isn’t available for this listing.':/login_required/.test(m)?'Please log in first.':/blocked/.test(m)?'You can’t message this person.':/suspended/.test(m)?'Your account is suspended.':'Could not send. '+m.slice(0,80)};
function openMsg(id,kind){const p=P[id];if(!p)return;if(p.sample)return toast('Sample listing: messages and requests work on real listings');if(!UID){location.href='login.html';return}
 const k=kind||'text',box=$('#composer'),d={text:'Hi! Is this still available?',exchange_request:'Hi! I’d like to exchange. Here’s what I can offer: ',donation_request:'Hi! I’d love this item if it’s still available. '}[k];
 box.hidden=false;box.innerHTML=`<label for="m-body">${k=='text'?'Message to the seller':k=='exchange_request'?'Your exchange request':'Your request'}</label><textarea class="f" id="m-body" rows="3" maxlength="1000">${d}</textarea><p class="err" id="m-err" role="alert"></p><button class="btn" onclick="startChat(${id},'${k}')">Send</button>`;$('#m-body').focus()}
async function startChat(id,kind){const b=$('#m-body').value.trim(),e=$('#m-err');if(!b)return e.textContent='Write a message first.';
 const r=await sb.rpc('start_conversation',{p_listing:id,p_body:b,p_kind:kind});if(r.error)return e.textContent=chatErr(r.error);
 gtag('event',kind=='text'?'contact_seller':kind,{item_name:un(P[id].name)});location.href='messages.html?c='+r.data}
const myRead=x=>UID===x.buyer_id?'buyer_read_at':'seller_read_at',isUnread=x=>!!x.last_sender_id&&x.last_sender_id!==UID&&x.last_message_at>x[myRead(x)];
const other=x=>esc(CH.names[x.buyer_id===UID?x.seller_id:x.buyer_id]||'Student'),ltitle=x=>P[x.listing_id]&&!P[x.listing_id].rm?P[x.listing_id].name:'Listing',when=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const bub=m=>`<div class="bub${m.sender_id===UID?' me':''}">${m.kind!='text'?`<span class="badge">${m.kind=='exchange_request'?'Exchange request':'Donation request'}</span> `:''}${esc(m.body)}<small>${when(m.created_at)}</small></div>`;
async function chatLoad(){const c=await sb.from('conversations').select('*').order('last_message_at',{ascending:false});if(c.error)return false;CH.conv=c.data||[];{const b=await sb.from('blocks').select('blocked_id');CH.blocked=new Set((b.data||[]).map(x=>x.blocked_id))}
 const ids=[...new Set(CH.conv.flatMap(x=>[x.buyer_id,x.seller_id]).filter(i=>i&&i!=UID&&!CH.names[i]))];
 if(ids.length){const pr=await sb.from('profiles').select('id,full_name').in('id',ids);(pr.data||[]).forEach(p=>CH.names[p.id]=p.full_name||'Student')}return true}
function chatView(){const v=$('#view'),o=CH.conv.find(x=>x.id==CH.open),old=$('#c-in'),val=old?old.value:'',had=old&&document.activeElement===old;
 v.innerHTML=`<h1>Messages</h1><div class="chat${o?' t':''}"><aside class="clist" aria-label="Conversations">${CH.conv.length?CH.conv.map(x=>`<a class="citem${x.id==CH.open?' on':''}" href="messages.html?c=${x.id}" onclick="return pickChat('${x.id}')"><b>${other(x)}${isUnread(x)?'<i class="dot" role="img" aria-label="Unread"></i>':''}</b><span class="sub">${ltitle(x)}</span><span class="sub">${esc(x.last_preview)}</span></a>`).join(''):'<p class="empty" style="padding:24px">No conversations yet. Open a listing and tap Message seller.</p>'}</aside>
 <section class="cthread">${o?`<div class="chead"><a class="link back" href="messages.html" onclick="return pickChat(null)">‹ All</a><div><b>${other(o)}</b><br><a class="link" href="product.html?id=${o.listing_id}">${ltitle(o)}</a></div><span class="chact"><button class="link" onclick="openReport('conversation','${o.id}')">Report</button><button class="link" onclick="blockToggle('${ouid(o)}')">${CH.blocked.has(ouid(o))?'Unblock':'Block'}</button></span></div><div class="msgs" id="msgs" role="log" aria-live="polite" tabindex="0">${CH.msgs.map(bub).join('')}</div>${CH.blocked.has(ouid(o))?'<p class="empty" style="padding:14px 18px">You blocked this person. Unblock them to send messages.</p>':`<div class="cform"><input class="f" id="c-in" maxlength="1000" placeholder="Write a message" aria-label="Message" onkeydown="if(event.key=='Enter')chatSend()"><button class="btn" onclick="chatSend()">Send</button></div><p class="err" id="c-err" role="alert" style="padding:0 14px"></p>`}`:'<p class="empty" style="padding:24px">Select a conversation.</p>'}</section></div>`;
 const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight;if(val&&$('#c-in'))$('#c-in').value=val;if(had&&$('#c-in'))$('#c-in').focus()}
async function loadThread(){const m=await sb.from('messages').select('*').eq('conversation_id',CH.open).order('created_at');CH.msgs=m.data||[];chatView();await readOpen()}
async function readOpen(){const o=CH.conv.find(x=>x.id==CH.open);if(o&&isUnread(o)){await sb.rpc('mark_read',{p_conv:CH.open});o[myRead(o)]=new Date().toISOString();chatView();const un=await sb.rpc('unread_count');if(!un.error)setMsgBadge(un.data)}}
function pickChat(id){CH.open=id;history.replaceState(null,'','messages.html'+(id?'?c='+id:''));id?loadThread():chatView();return false}
async function chatSend(){const i=$('#c-in'),b=i.value.trim(),e=$('#c-err');if(!b)return;e.textContent='';i.disabled=true;
 const r=await sb.rpc('send_message',{p_conv:CH.open,p_body:b});i.disabled=false;if(r.error){e.textContent=chatErr(r.error);return}
 const t=new Date().toISOString(),o=CH.conv.find(x=>x.id==CH.open);if(!CH.msgs.some(x=>x.id==r.data))CH.msgs.push({id:r.data,conversation_id:CH.open,sender_id:UID,kind:'text',body:b,created_at:t});
 if(o){o.last_preview=b.slice(0,80);o.last_message_at=t;o.last_sender_id=UID;o[myRead(o)]=t}
 gtag('event','send_message');i.value='';chatView();$('#c-in').focus()}
async function chatPoll(){if(document.hidden||!CH.open&&!CH.conv)return;if(!await chatLoad())return;
 if(CH.open){const m=await sb.from('messages').select('*').eq('conversation_id',CH.open).order('created_at');if(m.data)CH.msgs=m.data}chatView();await readOpen()}
async function chatInit(){const v=$('#view');if(typeof sb=='undefined'||!sb||!UID){v.innerHTML='<h1>Messages</h1><p class="empty"><a href="login.html">Log in</a> to message sellers and buyers.</p>';return}
 if(!await chatLoad()){v.innerHTML='<h1>Messages</h1><p class="empty">Could not load your messages. Please refresh.</p>';return}
 const c=new URLSearchParams(location.search).get('c');CH.open=CH.conv.some(x=>x.id==c)?c:null;CH.open?await loadThread():chatView();
 try{sb.channel('chat').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},chatPoll).subscribe()}catch(e){}
 setInterval(chatPoll,20000)}

/* Razorpay checkout (test mode). The secret key only ever lives in the Supabase Edge Functions. */
const loadScript=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function fnErr(r){try{return(await r.error.context.json()).error||''}catch(_){return r.error.message||''}}
function orderDone(id,t,sh,its){gtag('event','purchase',{transaction_id:id,currency:'INR',value:t,shipping:sh,items:its});cart.filter(i=>i.rent).forEach(i=>BK.push({id:i.id,from:i.rent.from,to:i.rent.to}));cart=[];save();
 $('#view').innerHTML=`<div class="done"><span class="tick">✓</span><h1>Order confirmed</h1><p class="mute">Order ${id} for ${inr(t)} is confirmed and saved to your account.</p><div class="act" style="justify-content:center"><a class="btn" href="orders.html">View your orders</a><a class="btn ghost" href="products.html">Continue shopping</a></div></div>`;foc()}
async function rzpPay(fu){const e=$('#payError'),btn=$('#payBtn'),ld=$('#payLoader'),fail=m=>{ld.style.display='none';btn.disabled=false;e.textContent=m};
 btn.disabled=true;ld.style.display='block';e.textContent='';
 gtag('event','add_payment_info',{currency:'INR',value:sub(),payment_type:'razorpay',items:items()});
 const its=items(),lines=cart.map(i=>i.rent?{id:i.id,qty:1,from:i.rent.from,to:i.rent.to}:{id:i.id,qty:i.qty});
 const r=await sb.functions.invoke('create-payment',{body:{items:lines,mode:fu.mode,detail:fu.detail}});
 if(r.error||!r.data||r.data.error)return fail(orderErr({message:r.error?await fnErr(r):r.data.error}));
 const d=r.data;
 try{if(typeof Razorpay=='undefined')await loadScript('https://checkout.razorpay.com/v1/checkout.js')}catch(_){await sb.rpc('cancel_pending_order',{p_order:d.order_id});return fail('Could not load the payment window. Check your connection and try again.')}
 const rz=new Razorpay({key:d.key_id,amount:d.amount,currency:'INR',order_id:d.razorpay_order_id,name:'Unisell',description:'Order '+d.order_id,theme:{color:'#0071e3'},
  handler:async resp=>{const v=await sb.functions.invoke('verify-payment',{body:{order_id:d.order_id,razorpay_order_id:resp.razorpay_order_id,razorpay_payment_id:resp.razorpay_payment_id,razorpay_signature:resp.razorpay_signature}});
   if(v.error||!v.data||!v.data.ok)return fail('We received your payment but could not confirm it yet. Check Orders in a minute. Order '+d.order_id);
   orderDone(d.order_id,+d.total,+d.shipping,its)},
  modal:{ondismiss:async()=>{await sb.rpc('cancel_pending_order',{p_order:d.order_id});fail('Payment cancelled. Your cart is still saved.')}}});
 rz.on('payment.failed',x=>fail('Payment failed: '+((x.error&&x.error.description)||'please try again')));
 rz.open()}

/* trust: reviews, reports, blocking, admin */
const REV=new Set(),AD={reports:[],names:{},listings:{},all:false},stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const repErr=e=>{const m=e.message||'';return /already_reported/.test(m)?'You have already reported this.':/rate_limited/.test(m)?'You’ve sent too many reports today.':/suspended/.test(m)?'Your account is suspended.':/verify_required/.test(m)?'Please confirm your email first.':/not_found/.test(m)?'That could not be found.':'Could not send. '+m.slice(0,60)};
const revErr=e=>{const m=e.message||'';return /not_completed/.test(m)?'Reviews open a few minutes after your order.':/already_reviewed/.test(m)?'You have already reviewed this item.':/suspended/.test(m)?'Your account is suspended.':/verify_required/.test(m)?'Please confirm your email first.':'Could not save your review. '+m.slice(0,60)};
function modal(html){closeModal();const d=document.createElement('div');d.className='modal';d.id='modal';d.innerHTML=`<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="mt">${html}</div>`;document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target==d)closeModal()});const f=d.querySelector('select,textarea,input,button');if(f)f.focus()}
function closeModal(){const m=$('#modal');if(m)m.remove()}
addEventListener('keydown',e=>{if(e.key=='Escape')closeModal()});
function openReport(type,id){if(!UID){location.href='login.html';return}
 modal(`<h2 id="mt">Report</h2><label for="r-reason">Reason</label><select class="f" id="r-reason" style="margin:0"><option value="scam">Scam or fraud</option><option value="fake">Fake product</option><option value="misleading">Misleading listing</option><option value="spam">Spam</option><option value="harassment">Harassment</option><option value="prohibited">Prohibited item</option><option value="other">Something else</option></select><label for="r-det">Details (optional)</label><textarea class="f" id="r-det" rows="3" maxlength="500"></textarea><p class="err" id="r-err" role="alert"></p><div class="act"><button class="btn" onclick="sendReport('${type}','${id}')">Send report</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div>`)}
async function sendReport(type,id){const r=await sb.rpc('report_content',{p_type:type,p_id:String(id),p_reason:$('#r-reason').value,p_details:$('#r-det').value.trim()});if(r.error)return $('#r-err').textContent=repErr(r.error);gtag('event','report_submitted',{target_type:type});closeModal();toast('Report sent. Thank you.')}
async function blockToggle(uid){const on=CH.blocked.has(uid),r=await sb.rpc(on?'unblock_user':'block_user',{p_user:uid});if(r.error)return toast('Could not update. Please try again.');on?CH.blocked.delete(uid):CH.blocked.add(uid);if(!on)gtag('event','block_user');chatView();toast(on?'Unblocked':'Blocked. They can no longer message you.')}
async function loadReviews(k,v,box){const r=await sb.from('reviews').select('*').eq(k,v).order('created_at',{ascending:false});if(r.error||!r.data||!r.data.length){box.innerHTML='';return}
 const ids=[...new Set(r.data.map(x=>x.reviewer_id))],pr=await sb.from('profiles').select('id,full_name').in('id',ids),nm={};(pr.data||[]).forEach(p=>nm[p.id]=p.full_name||'Student');
 const avg=r.data.reduce((s,x)=>s+x.rating,0)/r.data.length;
 box.innerHTML=`<h2>Reviews</h2><p class="sub" style="margin:6px 0 14px"><span aria-hidden="true">${stars(Math.round(avg))}</span> ${avg.toFixed(1)} out of 5 from ${r.data.length} review${r.data.length>1?'s':''}</p>`+r.data.slice(0,10).map(x=>`<div class="rev"><b>${esc(nm[x.reviewer_id]||'Student')}</b> <span role="img" aria-label="${x.rating} out of 5 stars">${stars(x.rating)}</span><p>${esc(x.body)}</p><small class="sub">${when(x.created_at)}</small></div>`).join('')}
function pdpExtras(){const p=P[+new URLSearchParams(location.search).get('id')];if(!p||p.rm||p.sample||typeof sb=='undefined'||!sb)return;
 const c=$('#composer');if(c&&!p.mine)c.insertAdjacentHTML('afterend',`<p class="sub"><button class="link" onclick="openReport('listing','${p.id}')">Report this listing</button></p>`);
 const d=$('.pdp');if(d){d.insertAdjacentHTML('afterend','<div class="sec" id="revbox"></div>');loadReviews('listing_id',p.id,$('#revbox'))}}
function sellerExtras(){const q=new URLSearchParams(location.search),u=q.get('u'),me=q.get('s')=='You'||(!!u&&u==UID),l=V().filter(p=>me?p.mine:u?p.sid==u:false),v=$('#view');
 if(!l.length||l[0].sample||typeof sb=='undefined'||!sb)return;v.insertAdjacentHTML('beforeend','<div class="sec" id="revbox"></div>');loadReviews('seller_id',l[0].sid,$('#revbox'));
 if(!me)v.insertAdjacentHTML('beforeend',`<p class="sub"><button class="link" onclick="openReport('user','${l[0].sid}')">Report this seller</button></p>`)}
const canRev=(o,t)=>!!t.lid&&Date.now()-o.date>360000&&!REV.has(o.id+'|'+t.lid);
function openReview(oid,lid){const p=P[lid];modal(`<h2 id="mt">Review ${p?p.name:'this item'}</h2><label for="rv-r">Rating</label><select class="f" id="rv-r" style="margin:0"><option value="5">5 stars: excellent</option><option value="4">4 stars: good</option><option value="3">3 stars: okay</option><option value="2">2 stars: poor</option><option value="1">1 star: bad</option></select><label for="rv-b">Your review (optional)</label><textarea class="f" id="rv-b" rows="3" maxlength="500"></textarea><p class="err" id="rv-err" role="alert"></p><div class="act"><button class="btn" onclick="sendReview('${oid}',${lid})">Submit review</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div>`)}
async function sendReview(oid,lid){const r=await sb.rpc('submit_review',{p_order:oid,p_listing:lid,p_rating:+$('#rv-r').value,p_body:$('#rv-b').value.trim()});if(r.error)return $('#rv-err').textContent=revErr(r.error);REV.add(oid+'|'+lid);gtag('event','review_submitted');closeModal();toast('Thanks for your review');ord()}
async function adminInit(){const v=$('#view');if(typeof sb=='undefined'||!sb||!UID){v.innerHTML='<h1>Admin</h1><p class="empty"><a href="login.html">Log in</a> to continue.</p>';return}
 const a=await sb.rpc('is_admin');if(a.error||!a.data){v.innerHTML='<h1>Admin</h1><p class="empty">You don’t have access to this page.</p>';return}
 const r=await sb.from('reports').select('*').order('created_at',{ascending:false});if(r.error){v.innerHTML='<h1>Reports</h1><p class="empty">Could not load reports.</p>';return}
 AD.reports=r.data||[];const uids=new Set(),lids=new Set();AD.reports.forEach(x=>{uids.add(x.reporter_id);if(x.target_type=='user')uids.add(x.target_id);if(x.target_type=='listing')lids.add(+x.target_id)});
 if(uids.size){const pr=await sb.from('profiles').select('id,full_name').in('id',[...uids]);(pr.data||[]).forEach(p=>AD.names[p.id]=p.full_name||'Student')}
 if(lids.size){const ls=await sb.from('listings').select('id,name,removed').in('id',[...lids]);(ls.data||[]).forEach(l=>AD.listings[l.id]=l)}adminView()}
function adminView(){const l=AD.reports.filter(x=>AD.all||x.status=='open'),tgt=x=>x.target_type=='listing'?`Listing <a class="link" href="product.html?id=${esc(x.target_id)}">${esc((AD.listings[x.target_id]||{}).name||x.target_id)}</a>${(AD.listings[x.target_id]||{}).removed?' (removed)':''}`:x.target_type=='user'?`User ${esc(AD.names[x.target_id]||x.target_id)}`:`Conversation <button class="link" onclick="adminMsgs(${x.id})">View messages</button><div id="am-${x.id}"></div>`;
 $('#view').innerHTML=`<div class="row"><h1>Reports</h1><button class="chip${AD.all?' on':''}" aria-pressed="${AD.all}" onclick="AD.all=!AD.all;adminView()">${AD.all?'Showing all':'Open only'}</button></div>`+(l.length?l.map(x=>`<div class="ord"><div class="row"><b>${esc(x.target_type)}: ${esc(x.reason)}</b><span class="badge">${esc(x.status)}</span></div><p class="sub">${when(x.created_at)}, reported by ${esc(AD.names[x.reporter_id]||'a student')}</p><p>${esc(x.details)||'<span class="sub">No details</span>'}</p><p class="sub">${tgt(x)}</p>${x.status=='open'?`<input class="f" id="n-${x.id}" maxlength="200" placeholder="Note (optional)" aria-label="Note"><div class="act" style="margin-top:10px"><button class="btn ghost" onclick="adminAct(${x.id},'dismiss')">Dismiss</button><button class="btn ghost" onclick="adminAct(${x.id},'resolve')">Mark resolved</button>${x.target_type=='listing'?`<button class="btn" onclick="adminAct(${x.id},'remove_listing')">Remove listing</button>`:''}${x.target_type!='conversation'?`<button class="btn" onclick="adminAct(${x.id},'suspend_user')">Suspend ${x.target_type=='listing'?'seller':'user'}</button>`:''}</div>`:`<p class="sub">Outcome: ${esc(x.resolution)}</p>`}</div>`).join(''):'<p class="empty">No reports.</p>')}
async function adminAct(id,act){const r=await sb.rpc('admin_resolve_report',{p_report:id,p_action:act,p_note:($('#n-'+id)||{value:''}).value.trim()});if(r.error)return toast('Failed: '+(r.error.message||'').slice(0,60));toast('Done');adminInit()}
async function adminMsgs(id){const r=await sb.rpc('admin_report_messages',{p_report:id}),b=$('#am-'+id);if(r.error){b.textContent='Could not load messages.';return}b.innerHTML=(r.data||[]).map(m=>`<div class="bub${m.kind!='text'?'':''}" style="max-width:100%;margin-top:8px">${esc(m.body)}<small>${when(m.created_at)}</small></div>`).join('')||'<p class="sub">No messages.</p>'}
/* AI search (optional, switched on in auth.js; the AI only chooses filters, results are always real listings) */
function aiBar(){if(!AI_SEARCH)return;$('#b1').insertAdjacentHTML('beforebegin',`<form class="aibar" onsubmit="return aiGo(event)"><label class="sr" for="ai-q">Ask AI to find something</label><input class="f" id="ai-q" maxlength="200" placeholder="Try: a cheap used laptop for coding, or free books for first year"><button class="btn" id="ai-go">✨ Ask AI</button></form><p class="sub" id="ai-note" role="status">${UID?'The AI only picks filters. Your search words are sent to an AI service, so don’t type personal details. Results are always real listings.':'<a class="link" href="login.html">Log in</a> to use AI search.'}</p>`)}
async function aiGo(e){e.preventDefault();const q=$('#ai-q').value.trim(),n=$('#ai-note');if(q.length<2)return false;if(!UID){location.href='login.html';return false}
 const b=$('#ai-go');b.disabled=true;n.textContent='Thinking…';const r=await sb.functions.invoke('ai-search',{body:{query:q}});b.disabled=false;
 if(r.error||!r.data||r.data.error){console.error('ai-search',r.error,r.data);let m='',why='';try{const j=await r.error.context.json();m=j.error;why=j.reason||(j.message?String(j.message):'')||(j.code?String(j.code):'')}catch(_){m=r.data&&r.data.error;why=(r.data&&r.data.reason)||(r.error&&r.error.context&&r.error.context.status?'http_'+r.error.context.status:(r.error&&r.error.name)||'')}const st=r.error&&r.error.context&&r.error.context.status;if(st)why='HTTP '+st+(why?', '+why:'');n.textContent=m=='quota_exceeded'?'You’ve used today’s AI searches. The normal search still works.':'AI search is unavailable right now'+(why?' ('+String(why).slice(0,130)+')':'')+'. Try the normal search.';return false}
 const f=r.data.filters||{};Object.assign(S,{cat:f.category||'all',type:f.type||'all',campus:f.campus||'all',cond:f.condition==null?'all':f.condition,max:f.max_price||0,sort:f.sort||'f',q:'',saved:false,w:(f.words||[]).map(w=>String(w).toLowerCase().replace(/s$/,''))});
 shop();n.textContent='AI understood: '+(r.data.summary||q)+' Results are real listings.';gtag('event','ai_search');return false}

/* account: cart and wishlist sync, shared rental bookings, orders */
const orderErr=e=>{const m=e.message||'';return /verify_required/.test(m)?'Please confirm your email before checking out.':/own_listing/.test(m)?'You can’t buy your own listing. Remove it from your cart.':/listing_unavailable/.test(m)?'One of the items is no longer available. Remove it and try again.':(/exclusion|conflicting/.test(m)||e.code=='23P01')?'Those rental dates were just booked by someone else. Choose other dates.':/bad_dates/.test(m)?'A rental date is invalid or in the past. Remove it and choose again.':/login_required/.test(m)?'Please log in to check out.':'Payment could not be completed. '+m.slice(0,80)};
function sync(){if(!UID||typeof sb=='undefined'||!sb)return;const sig=JSON.stringify([cart,[...W]]);if(sig===sync.sig)return;clearTimeout(sync.t);
 sync.t=setTimeout(async()=>{const r=await sb.from('user_data').upsert({user_id:UID,cart,wishlist:[...W],updated_at:new Date().toISOString()});if(r.error)console.warn(r.error);else sync.sig=sig},700)}
async function loadAccount(){if(typeof sb=='undefined'||!sb)return;
 try{if(page=='product'||page=='cart'){const b=await sb.from('bookings').select('listing_id,start_date,end_date').gte('end_date',iso(new Date()));if(!b.error&&b.data){BK.length=0;b.data.forEach(r=>BK.push({id:r.listing_id,from:r.start_date,to:r.end_date}))}}
  const au=await AUTH.user();if(!au)return;UID=au.id;
  const ud=await sb.from('user_data').select('cart,wishlist').eq('user_id',UID).maybeSingle();
  if(!ud.error){const sc=Array.isArray(ud.data&&ud.data.cart)?ud.data.cart:[],sw=Array.isArray(ud.data&&ud.data.wishlist)?ud.data.wishlist:[],m=new Map();
   [...sc,...cart].forEach(i=>{if(!i||!P[i.id]||P[i.id].rm)return;const k=i.id+'|'+(i.rent?i.rent.from+i.rent.to:''),o=m.get(k),q=Math.max(1,i.qty||1);
    m.set(k,{id:i.id,name:P[i.id].name,price:i.rent?P[i.id].price*nd(i.rent.from,i.rent.to):P[i.id].price,qty:i.rent?1:Math.max(q,o?o.qty:0),rent:i.rent})});
   cart=[...m.values()];W=new Set([...sw,...W].filter(i=>P[i]&&!P[i].rm));DB.cart.set(cart);DB.wish.set([...W]);sync.sig=JSON.stringify([sc,sw]);sync()}
  if(page=='orders'){const o=await sb.from('orders').select('*,order_items(*)').eq('payment_status','paid').order('created_at',{ascending:false});
   if(!o.error&&o.data){O.length=0;o.data.forEach(r=>O.push({id:r.id,date:Date.parse(r.created_at),total:+r.total,method:r.method,status:r.status,fu:{mode:r.fulfilment_mode,detail:r.fulfilment_detail},items:r.order_items.map(i=>({lid:i.listing_id,name:i.rent_from?`${esc(i.name)} (rental ${fd(i.rent_from)} to ${fd(i.rent_to)})`:esc(i.name),qty:i.qty,price:+i.price}))}))}}
  if(page=='orders'){const rv=await sb.from('reviews').select('order_id,listing_id').eq('reviewer_id',UID);REV.clear();(rv.data||[]).forEach(x=>REV.add(x.order_id+'|'+x.listing_id))}
  const un=await sb.rpc('unread_count');if(!un.error)setMsgBadge(un.data)
 }catch(e){console.warn(e)}}

/* init */
function boot(){
document.querySelectorAll('[data-art]').forEach(e=>{e.classList.add('art');e.style.setProperty('--h',e.dataset.h);e.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">${G[e.dataset.art]}</svg>`;e.querySelectorAll('svg *').forEach(s=>s.setAttribute('pathLength',1))});
const feat=$('#featured');if(feat)feat.innerHTML=V().filter(p=>p.id%15==1).slice(0,4).map(card).join('');
if(page=='shop'){const u=new URLSearchParams(location.search),h=location.hash.slice(1);S.q=(u.get('q')||'').toLowerCase();if(CATS[h])S.cat=h;document.querySelector('.search').value=u.get('q')||'';bars();aiBar();shop()}
if(page=='product'){pdp();pdpExtras()}if(page=='sell')sellInit();if(page=='seller'){sellerPg();sellerExtras()}if(page=='wishlist')wl();if(page=='orders')ord();
if(page=='cart')cartView();if(page=='compare')cmpPg();if(page=='messages')chatInit();if(page=='admin')adminInit();cbar();
const vid=DB.viewed.get().map(i=>P[i]).filter(p=>p&&!p.rm).slice(0,4),rc=recs(4);
if($('#viewSec')&&vid.length){$('#viewSec').hidden=false;$('#viewGrid').innerHTML=vid.map(card).join('')}
if($('#recSec')&&rc.length){$('#recSec').hidden=false;$('#recGrid').innerHTML=rc.map(card).join('')}
/* scroll motion */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,bar=document.createElement('div');bar.id='prog';document.body.prepend(bar);
function rv(){const io=rv.io||(rv.io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rv.io.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -6% 0px'}));
 document.querySelectorAll('.card,.cat,.perks>div,.sec>.row,.prose>*,.line,.ord,.facts').forEach(e=>{if(e.dataset.rv)return;e.dataset.rv=1;e.classList.add('rv');e.style.transitionDelay=[...e.parentNode.children].indexOf(e)%4*70+'ms';io.observe(e)});}
['#view','#grid'].forEach(s=>{const e=$(s);if(e)new MutationObserver(rv).observe(e,{childList:true})});rv();
if(RM)bar.style.display='none';else{const hero=$('.hero-top');
 const on=()=>{const y=scrollY,vh=innerHeight;bar.style.transform=`scaleX(${Math.min(1,y/(document.documentElement.scrollHeight-vh||1))})`;
  if(hero){const k=Math.min(1,y/(vh*.6));hero.style.opacity=1-k;hero.style.transform=`translateY(${y*.18}px) scale(${1-k*.06})`}};
 let q;addEventListener('scroll',()=>{cancelAnimationFrame(q);q=requestAnimationFrame(on)},{passive:true});on()}
save();
}
save();
(NEED.includes(page)?loadListings().then(loadAccount):Promise.resolve()).then(boot,boot);
if(!NEED.includes(page))loadAccount().then(save);
