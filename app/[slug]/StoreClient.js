'use client';
import {useEffect,useMemo,useState} from 'react';
import {doc,getDoc,collection,getDocs,addDoc} from 'firebase/firestore';
import {db,fmt,isLive,DISTRICTS} from '../../lib/firebase';
import {T} from '../../lib/i18n';
const pr=p=>p.salePrice>0&&p.salePrice<p.price?p.salePrice:p.price;

/* ---------- shared style tokens (UI only) ---------- */
const INP="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[var(--brand)] focus:bg-white focus:ring-4 focus:ring-[var(--brand)]/15";
const BTN="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50";
const BRAND=BTN+" bg-[var(--brand)] text-white shadow-lg shadow-black/10 hover:brightness-110";
const GHOST=BTN+" border border-gray-200 bg-white text-gray-800 hover:bg-gray-50";
const LBL="mb-2 block text-xs font-semibold text-gray-500";
const ICON="grid place-items-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200";
const CHIP="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3.5 py-2 text-xs font-semibold text-gray-700 sm:text-[13px]";

export default function StoreClient({slug}){
 const [s,setS]=useState();const [ps,setPs]=useState([]);const [cart,setCart]=useState([]);const [sel,setSel]=useState(null);const [open,setOpen]=useState(false);
 const [q,setQ]=useState('');const [cat,setCat]=useState('');const [lang,setLang]=useState('en');const [img,setImg]=useState(0);const [opt,setOpt]=useState({});const [qty,setQty]=useState(1);
 const [c,setC]=useState({name:'',phone:'',address:'',district:'',note:''});const [code,setCode]=useState('');const [cp,setCp]=useState(null);
 const t=T[lang];
 const openP=p=>{setSel(p);setImg(0);setQty(1);setOpt(Object.fromEntries((p.variants||[]).map(v=>[v.name,v.options[0]])))};
 useEffect(()=>{(async()=>{let cc=[];try{cc=JSON.parse(localStorage['c-'+slug]||'[]');setC(x=>({...x,...JSON.parse(localStorage.cust||'{}')}))}catch{}
  setLang(localStorage.lang||'en');
  const d=await getDoc(doc(db,'stores',slug));if(!d.exists())return setS(null);const x=d.data();setCart(cc);setS(x);
  if(isLive(x)){const list=(await getDocs(collection(db,'stores',slug,'products'))).docs.map(y=>({id:y.id,...y.data()}));setPs(list);
   const pid=new URLSearchParams(location.search).get('p');const f=list.find(p=>p.id===pid);if(f)openP(f)}})()},[slug]);
 useEffect(()=>{if(s)localStorage['c-'+slug]=JSON.stringify(cart)},[cart]);
 /* lock page scroll + Esc to close while a popup is open */
 useEffect(()=>{const on=sel||open;document.body.style.overflow=on?'hidden':'';
  const k=e=>{if(e.key==='Escape'){setSel(null);setOpen(false)}};window.addEventListener('keydown',k);
  return()=>{document.body.style.overflow='';window.removeEventListener('keydown',k)}},[sel,open]);
 const cats=useMemo(()=>[...new Set(ps.map(p=>p.category).filter(Boolean))],[ps]);
 const list=useMemo(()=>ps.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())&&(!cat||p.category===cat)),[ps,q,cat]);

 if(s===undefined)return <div className="grid min-h-screen place-items-center bg-gray-50"><div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-800"/></div>;
 if(s===null)return <div className="grid min-h-screen place-items-center bg-gray-50 px-6 text-center"><div><div className="text-6xl">🛍️</div><p className="mt-3 text-lg font-semibold text-gray-700">Store not found.</p></div></div>;
 if(!isLive(s))return <div className="grid min-h-screen place-items-center bg-gray-50 px-6 text-center"><div><div className="text-6xl">🔧</div><p className="mt-3 text-lg font-semibold text-gray-700">This store is temporarily unavailable.</p></div></div>;
 const closed=s.isOpen===false;
 const sub=cart.reduce((a,i)=>a+i.price*i.qty,0);const count=cart.reduce((a,i)=>a+i.qty,0);
 const disc=cp?(cp.pct?Math.round(sub*cp.v/100):Math.min(cp.v,sub)):0;
 const del=s.delivery>0&&!(s.freeOver>0&&sub>=s.freeOver)?s.delivery:0;const total=sub-disc+del;
 const add=()=>{const vt=Object.entries(opt).map(([k,v])=>k+': '+v).join(', ');const key=sel.id+vt;
  setCart(x=>x.find(i=>i.key===key)?x.map(i=>i.key===key?{...i,qty:i.qty+qty}:i):[...x,{key,name:sel.name,price:pr(sel),vt,qty}]);setSel(null);setOpen(true)};
 const chg=(k,d)=>setCart(x=>x.map(i=>i.key===k?{...i,qty:i.qty+d}:i).filter(i=>i.qty>0));
 const rm=k=>setCart(x=>x.filter(i=>i.key!==k));
 const clearAll=()=>{if(confirm(t.clearAsk||'Remove all items from your cart?')){setCart([]);setCp(null);setCode('')}};
 const apply=()=>{const f=(s.coupons||'').split(';').map(z=>z.trim().split(':')).find(([a])=>a&&a.trim().toUpperCase()===code.trim().toUpperCase());
  if(!f||!f[1])return alert(t.bad);const pct=f[1].trim().endsWith('%');setCp({code:f[0].trim().toUpperCase(),pct,v:parseFloat(f[1])})};
 const send=()=>{if(!c.name||!c.phone||!c.address)return alert(t.fill);localStorage.cust=JSON.stringify({name:c.name,phone:c.phone,address:c.address,district:c.district});
  const items=cart.map(i=>({name:i.name,price:i.price,qty:i.qty,vt:i.vt}));
  const order={items,total,customer:c.name,phone:c.phone,address:c.address,district:c.district,note:c.note,delivery:del,discount:disc,code:cp?.code||'',createdAt:Date.now(),status:'new'};
  addDoc(collection(db,'stores',slug,'orders'),order).catch(()=>null);
  const lines=cart.map((i,n)=>`${n+1}. ${i.name}${i.vt?' ('+i.vt+')':''} x${i.qty} = ${fmt(i.price*i.qty)}`);
  const text=`*New Order - ${s.name}*\n\n${lines.join('\n')}\n\nSubtotal: ${fmt(sub)}${disc?`\nDiscount (${cp.code}): -${fmt(disc)}`:''}${del?`\nDelivery: ${fmt(del)}`:''}\n*Total: ${fmt(total)}*\n\nName: ${c.name}\nPhone: ${c.phone}\nAddress: ${c.address}${c.district?', '+c.district:''}${c.note?'\nNote: '+c.note:''}`;
  window.open(`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(text)}`,'_blank');setCart([]);setCp(null);setOpen(false)};
 const share=p=>{const u=`${location.origin}/${slug}?p=${p.id}`;navigator.share?navigator.share({title:p.name,url:u}).catch(()=>{}):window.open('https://wa.me/?text='+encodeURIComponent(p.name+' '+u))};
 const soc=[['Facebook',s.facebook],['Instagram',s.instagram],['TikTok',s.tiktok],['📍 Map',s.maps]].filter(x=>x[1]);
 const initial=(s.name||'?').charAt(0);

 return(<div style={{'--brand':s.color||'#059669',fontFamily:"'Plus Jakarta Sans',system-ui,'Noto Sans Sinhala','Noto Sans Tamil',sans-serif"}} className="min-h-screen w-full bg-[#f6f7f9] text-gray-900 antialiased">
  <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
   .no-sb::-webkit-scrollbar{display:none}.no-sb{scrollbar-width:none}
   @keyframes pop{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
   @keyframes slide{from{transform:translateX(100%)}to{transform:none}}
   @keyframes fade{from{opacity:0}to{opacity:1}}
   .a-pop{animation:pop .28s ease-out}.a-slide{animation:slide .3s ease-out}.a-fade{animation:fade .2s ease-out}
   html{scroll-behavior:smooth}
   @media (prefers-reduced-motion:reduce){.a-pop,.a-slide,.a-fade{animation:none}html{scroll-behavior:auto}}`}</style>

  {/* ================= TOP MENU ================= */}
  <header className="sticky top-0 z-40 w-full border-b border-gray-200/70 bg-white/85 backdrop-blur-xl">
   <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center gap-3 px-4 sm:px-8">
    <a href="#top" className="flex min-w-0 items-center gap-3">
     <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[var(--brand)] text-lg font-extrabold text-white">{s.logo?<img className="h-full w-full object-cover" src={s.logo} alt=""/>:initial}</span>
     <span className="hidden min-w-0 truncate text-base font-extrabold tracking-tight sm:block">{s.name}</span>
    </a>
    <nav className="ml-2 hidden items-center gap-1 text-sm font-semibold text-gray-600 lg:flex">
     <a href="#top" className="rounded-lg px-3 py-2 hover:bg-gray-100 hover:text-gray-900">Home</a>
     <a href="#products" className="rounded-lg px-3 py-2 hover:bg-gray-100 hover:text-gray-900">{t.all}</a>
     {soc.slice(0,3).map(([n,u])=><a key={n} href={u} target="_blank" rel="noreferrer" className="rounded-lg px-3 py-2 hover:bg-gray-100 hover:text-gray-900">{n}</a>)}
    </nav>
    <div className="relative ml-auto hidden max-w-md flex-1 md:block">
     <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
     <input className={INP+" !rounded-full !pl-10"} placeholder={t.search} value={q} onChange={e=>setQ(e.target.value)}/>
    </div>
    <select value={lang} onChange={e=>{setLang(e.target.value);localStorage.lang=e.target.value}} className="ml-auto rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-xs font-bold outline-none md:ml-0"><option value="en">EN</option><option value="si">සිං</option><option value="ta">தமி</option></select>
    <button onClick={()=>setOpen(true)} aria-label={t.cart} className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gray-900 text-white transition hover:bg-black active:scale-95">
     <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg>
     {count>0&&<i className="absolute -right-1.5 -top-1.5 grid min-w-[20px] place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold not-italic ring-2 ring-white">{count}</i>}</button>
   </div>
   <div className="px-4 pb-3 md:hidden"><input className={INP+" !rounded-full"} placeholder={t.search} value={q} onChange={e=>setQ(e.target.value)}/></div>
  </header>

  {/* ================= HERO: banner + identity card ================= */}
  <section id="top" className="w-full">
   {/* banner */}
   <div className="relative h-44 w-full overflow-hidden bg-gray-900 sm:h-64 lg:h-80 xl:h-[380px]">
    {s.banner
        ?<img src={s.banner} alt="" className="h-full w-full object-cover"/>
        :<div className="h-full w-full" style={{background:'radial-gradient(circle at 15% 20%,rgba(255,255,255,.22),transparent 40%),radial-gradient(circle at 85% 80%,rgba(255,255,255,.14),transparent 45%),linear-gradient(135deg,var(--brand),#0f172a)'}}/>}
    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10"/>
   </div>

   {/* identity card overlapping the banner */}
   <div className="mx-auto -mt-16 w-full max-w-[1600px] px-4 sm:-mt-20 sm:px-8">
    <div className="relative rounded-3xl bg-white p-5 shadow-xl shadow-black/5 ring-1 ring-gray-200/70 sm:p-7">
     <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
      {/* logo */}
      <div className="-mt-14 h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-white shadow-xl ring-1 ring-gray-200/70 sm:-mt-20 sm:h-32 sm:w-32 lg:-mt-0 lg:h-28 lg:w-28">
       {s.logo?<img className="h-full w-full object-cover" src={s.logo} alt={s.name}/>:<span className="grid h-full w-full place-items-center bg-[var(--brand)] text-4xl font-extrabold text-white">{initial}</span>}
      </div>
      {/* name + description */}
      <div className="min-w-0 flex-1">
       <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">{s.name}</h1>
        <span className={'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold '+(closed?'bg-red-50 text-red-700':'bg-emerald-50 text-emerald-700')}><i className={'h-2 w-2 rounded-full '+(closed?'bg-red-500':'animate-pulse bg-emerald-500')}/>{closed?'Closed':'Open now'}</span>
       </div>
       {s.description&&<p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-500 sm:text-base">{s.description}</p>}
      </div>
      {/* actions */}
      <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
       <a href="#products" className={BRAND+" flex-1 sm:flex-none"}>🛍️ {t.all}</a>
       <button onClick={()=>setOpen(true)} className={GHOST+" relative flex-1 sm:flex-none"}>🛒 {t.cart}{count>0&&<i className="grid min-w-[22px] place-items-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold not-italic text-white">{count}</i>}</button>
      </div>
     </div>

     {/* info chips + socials */}
     {/*<div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-5">*/}
     {/* <span className={CHIP}>💬 WhatsApp ordering</span>*/}
     {/* {ps.length>0&&<span className={CHIP}>📦 {ps.length} items</span>}*/}
     {/* {s.delivery>0?<span className={CHIP}>🚚 {t.del}: {fmt(s.delivery)}</span>:<span className={CHIP}>🚚 {t.free}</span>}*/}
     {/* {s.delivery>0&&s.freeOver>0&&<span className={CHIP}>🎁 {t.free}: {fmt(s.freeOver)}+</span>}*/}
     {/* {s.coupons&&<span className={CHIP+" !bg-amber-50 !text-amber-800"}>🏷️ {t.coupon}</span>}*/}
     {/* {soc.length>0&&<span className="mx-1 hidden h-6 w-px bg-gray-200 sm:block"/>}*/}
     {/* {soc.map(([n,u])=><a key={n} href={u} target="_blank" rel="noreferrer" className="rounded-full border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 transition hover:border-[var(--brand)] hover:text-[var(--brand)] sm:text-[13px]">{n}</a>)}*/}
     {/*</div>*/}
    </div>
   </div>
  </section>

  {closed&&<div className="mx-auto mt-5 w-full max-w-[1600px] px-4 sm:px-8"><p className="rounded-2xl bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-700 ring-1 ring-red-100">{t.closed}</p></div>}

  {/* ================= PRODUCTS ================= */}
  <main id="products" className="mx-auto w-full max-w-[1600px] scroll-mt-20 px-4 pb-32 pt-10 sm:px-8">
   <div className="mb-5"><h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{cat||t.all}</h2><p className="mt-1 text-sm text-gray-500">{list.length} / {ps.length}</p></div>
   {cats.length>0&&<div className="no-sb -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">{['',...cats].map(k=><button key={k} onClick={()=>setCat(k)} className={'whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition '+(cat===k?'bg-[var(--brand)] text-white shadow-lg shadow-black/10':'bg-white text-gray-700 ring-1 ring-gray-200 hover:ring-gray-300')}>{k||t.all}</button>)}</div>}

   <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">{list.map(p=><button key={p.id} onClick={()=>openP(p)} className="group flex flex-col overflow-hidden rounded-2xl bg-white text-left ring-1 ring-gray-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10">
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100"><img loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={p.images?.[0]||''} alt={p.name}/>
     {!p.inStock&&<><div className="absolute inset-0 bg-white/50"/><span className="absolute left-3 top-3 rounded-full bg-black/80 px-3 py-1 text-[11px] font-semibold text-white">{t.oos}</span></>}
     {p.inStock&&pr(p)<p.price&&<span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white shadow">−{Math.round((1-pr(p)/p.price)*100)}%</span>}
    </div>
    <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4">
     {p.category&&<span className="text-[11px] font-medium text-gray-400">{p.category}</span>}
     <h3 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-[15px]">{p.name}</h3>
     <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1"><span className="text-base font-extrabold text-[var(--brand)] sm:text-lg">{fmt(pr(p))}</span>{pr(p)<p.price&&<s className="text-xs font-normal text-gray-400">{fmt(p.price)}</s>}</p>
    </div></button>)}</div>
   {!list.length&&<div className="py-24 text-center"><div className="text-5xl">🔍</div><p className="mt-3 text-gray-500">{t.none}</p></div>}
  </main>

  {/* ================= FOOTER ================= */}
  <footer className="w-full bg-gray-900 text-gray-400">
   <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-3 px-4 py-7 text-sm sm:flex-row sm:px-8">
    <span className="font-semibold text-white">© {s.name}</span>
    <a className="text-xs underline hover:text-white" href="/">Powered by WA Store</a>
   </div>
  </footer>

  {/* ================= PRODUCT MODAL ================= */}
  {sel&&<div className="a-fade fixed inset-0 z-50 grid place-items-end bg-black/60 backdrop-blur-sm sm:place-items-center sm:p-6" onClick={()=>setSel(null)}><div className="a-pop relative grid max-h-[92vh] w-full max-w-4xl gap-6 overflow-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:grid-cols-2 sm:rounded-3xl sm:p-7" onClick={e=>e.stopPropagation()}>
   <button aria-label="Close" className={ICON+" absolute right-3 top-3 z-10 h-9 w-9 text-xl"} onClick={()=>setSel(null)}>×</button>
   <div><img className="aspect-square w-full rounded-2xl bg-gray-100 object-cover" src={sel.images?.[img]||''} alt={sel.name}/>{(sel.images||[]).length>1&&<div className="no-sb mt-3 flex gap-2 overflow-x-auto">{sel.images.map((u,i)=><img key={u} src={u} onClick={()=>setImg(i)} alt="" className={'h-16 w-16 shrink-0 cursor-pointer rounded-xl object-cover transition '+(i===img?'ring-2 ring-[var(--brand)] ring-offset-2':'opacity-60 hover:opacity-100')}/>)}</div>}</div>
   <div className="flex flex-col"><h2 className="pr-10 text-2xl font-extrabold leading-tight tracking-tight">{sel.name}</h2>
    <p className="my-3 flex items-baseline gap-3"><span className="text-3xl font-extrabold text-[var(--brand)]">{fmt(pr(sel))}</span>{pr(sel)<sel.price&&<s className="text-base font-normal text-gray-400">{fmt(sel.price)}</s>}</p>
    <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">{sel.description}</p>
    {(sel.variants||[]).map(v=><div key={v.name} className="mt-4"><span className={LBL}>{v.name}</span><div className="flex flex-wrap gap-2">{v.options.map(o=><button key={o} onClick={()=>setOpt({...opt,[v.name]:o})} className={'rounded-xl border px-4 py-2 text-sm font-semibold transition '+(opt[v.name]===o?'border-[var(--brand)] bg-[var(--brand)] text-white shadow-md':'border-gray-200 text-gray-700 hover:border-gray-400')}>{o}</button>)}</div></div>)}
    <div className="mt-auto pt-5">
     {sel.inStock&&!closed?<><div className="mb-4 inline-flex items-center gap-1 rounded-xl bg-gray-100 p-1"><button className="h-10 w-10 rounded-lg bg-white text-lg font-bold shadow-sm transition hover:bg-gray-50" onClick={()=>setQty(Math.max(1,qty-1))}>−</button><b className="w-12 text-center">{qty}</b><button className="h-10 w-10 rounded-lg bg-white text-lg font-bold shadow-sm transition hover:bg-gray-50" onClick={()=>setQty(qty+1)}>+</button></div><button className={BRAND+" w-full !py-4 !text-base"} onClick={add}>🛒 {t.add} · {fmt(pr(sel)*qty)}</button></>:<p className="rounded-xl bg-red-50 p-3 text-center font-semibold text-red-600">{closed?t.closed:t.oos}</p>}
     <button className={GHOST+" mt-2 w-full"} onClick={()=>share(sel)}>↗ {t.share}</button></div></div></div></div>}

  {/* ================= FLOATING CART BAR ================= */}
  {count>0&&!open&&<div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-5"><button className={BRAND+" mx-auto flex w-full max-w-lg justify-between !rounded-2xl !py-4 shadow-2xl"} onClick={()=>setOpen(true)}><span>🛒 {t.view} ({count})</span><span>{fmt(sub)}</span></button></div>}

  {/* ================= CART DRAWER ================= */}
  {open&&<div className="a-fade fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onClick={()=>setOpen(false)}><aside className="a-slide flex h-full w-full max-w-md flex-col bg-white shadow-2xl" onClick={e=>e.stopPropagation()}>
   <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
    <h2 className="text-lg font-extrabold">🛒 {t.cart} <span className="text-sm font-semibold text-gray-400">({count})</span></h2>
    <div className="flex items-center gap-2">
     {cart.length>0&&<button onClick={clearAll} className="rounded-full px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50">🗑 {t.clear||'Clear all'}</button>}
     <button aria-label="Close" className={ICON+" h-9 w-9 text-xl"} onClick={()=>setOpen(false)}>×</button>
    </div>
   </div>
   <div className="flex-1 space-y-3 overflow-auto p-5">
    {!cart.length&&<div className="py-16 text-center"><div className="text-5xl">🛒</div><p className="mt-3 text-gray-400">{t.empty}</p></div>}
    {cart.map(i=><div key={i.key} className="rounded-2xl bg-gray-50 p-3">
     <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 text-sm"><b className="line-clamp-2">{i.name}</b>{i.vt&&<p className="mt-0.5 text-xs text-gray-500">{i.vt}</p>}</div>
      <button onClick={()=>rm(i.key)} aria-label={t.remove||'Remove'} title={t.remove||'Remove'} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-600">
       <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg></button>
     </div>
     <div className="mt-2 flex items-center justify-between">
      <div className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm"><button className="h-8 w-8 rounded-lg text-lg font-bold hover:bg-gray-100" onClick={()=>chg(i.key,-1)}>−</button><b className="w-7 text-center text-sm">{i.qty}</b><button className="h-8 w-8 rounded-lg text-lg font-bold hover:bg-gray-100" onClick={()=>chg(i.key,1)}>+</button></div>
      <div className="text-right"><span className="block text-sm font-extrabold text-[var(--brand)]">{fmt(i.price*i.qty)}</span>{i.qty>1&&<span className="text-[11px] text-gray-400">{fmt(i.price)} × {i.qty}</span>}</div>
     </div>
    </div>)}
    {cart.length>0&&<div className="space-y-3 pt-2">
     <input className={INP} placeholder={t.name} value={c.name} onChange={e=>setC({...c,name:e.target.value})}/><input className={INP} type="tel" placeholder={t.phone} value={c.phone} onChange={e=>setC({...c,phone:e.target.value})}/>
     <textarea rows={2} className={INP} placeholder={t.address} value={c.address} onChange={e=>setC({...c,address:e.target.value})}/>
     <select className={INP} value={c.district} onChange={e=>setC({...c,district:e.target.value})}><option value="">{t.select}</option>{DISTRICTS.map(d=><option key={d}>{d}</option>)}</select>
     <input className={INP} placeholder={t.note} value={c.note} onChange={e=>setC({...c,note:e.target.value})}/>
     {s.coupons&&<div className="flex gap-2"><input className={INP} placeholder={t.coupon} value={code} onChange={e=>setCode(e.target.value)}/><button className={GHOST} onClick={apply}>{t.apply}</button></div>}
    </div>}
   </div>
   {cart.length>0&&<div className="space-y-3 border-t border-gray-100 bg-white p-5">
    <div className="space-y-1.5 text-sm text-gray-600"><div className="flex justify-between"><span>{t.sub}</span><span>{fmt(sub)}</span></div>{disc>0&&<div className="flex justify-between font-semibold text-emerald-700"><span>{t.disc} ({cp.code})</span><span>-{fmt(disc)}</span></div>}{s.delivery>0&&<div className="flex justify-between"><span>{t.del}</span><span>{del?fmt(del):t.free}</span></div>}<div className="flex justify-between border-t border-dashed border-gray-200 pt-2.5 text-lg font-extrabold text-gray-900"><span>{t.total}</span><span>{fmt(total)}</span></div></div>
    <button disabled={closed} className={BTN+" w-full bg-[#25d366] !py-4 !text-base text-white shadow-lg shadow-emerald-500/20 hover:brightness-105"} onClick={send}>{closed?t.closed:'💬 '+t.send}</button></div>}
  </aside></div>}
 </div>);
}