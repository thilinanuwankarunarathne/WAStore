'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
 collection,
 query,
 where,
 getDocs,
 getDoc,
 doc,
 updateDoc,
 addDoc,
 setDoc,
 deleteDoc,
 orderBy,
 limit,
} from 'firebase/firestore';
import QRCode from 'qrcode';
import { auth, db, monthKey, fmt, isLive } from '../../lib/firebase';
import { upload } from '../../lib/upload';

const v2t = (v) => (v || []).map((x) => x.name + ':' + x.options.join(',')).join('; ');
const t2v = (t) =>
    t
        .split(';')
        .map((x) => {
         const [n, o] = x.split(':');
         return n && o
             ? {
              name: n.trim(),
              options: o
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
             }
             : null;
        })
        .filter(Boolean);

const TABS = ['Orders', 'Products', 'Settings', 'Share', 'Subscription'];

export default function Dash() {
 const r = useRouter();
 const [st, setSt] = useState();
 const [ps, setPs] = useState([]);
 const [os, setOs] = useState([]);
 const [rq, setRq] = useState([]);
 const [cfg, setCfg] = useState({});
 const [tab, setTab] = useState('Orders');
 const [ed, setEd] = useState(null);
 const [msg, setMsg] = useState('');
 const [qr, setQr] = useState('');
 const [pm, setPm] = useState(monthKey());

 // Non-destructive UI filter states
 const [orderFilter, setOrderFilter] = useState('all');
 const [prodSearch, setProdSearch] = useState('');
 const [prodCat, setProdCat] = useState('');

 const load = async (u) => {
  const s = await getDocs(query(collection(db, 'stores'), where('ownerId', '==', u.uid)));
  if (s.empty) return setSt(false);
  const d = s.docs[0];
  const id = d.id;
  setSt({ id, ...d.data() });
  setPs(
      (await getDocs(collection(db, 'stores', id, 'products'))).docs.map((x) => ({
       id: x.id,
       ...x.data(),
      }))
  );
  setOs(
      (
          await getDocs(
              query(collection(db, 'stores', id, 'orders'), orderBy('createdAt', 'desc'), limit(100))
          )
      ).docs.map((x) => ({ id: x.id, ...x.data() }))
  );
  setRq(
      (await getDocs(query(collection(db, 'payreqs'), where('slug', '==', id)))).docs.map((x) => ({
       id: x.id,
       ...x.data(),
      }))
  );
  const c = await getDoc(doc(db, 'settings', 'main'));
  setCfg(c.exists() ? c.data() : {});
  QRCode.toDataURL(location.origin + '/' + id, { width: 480, margin: 1 }).then(setQr);
 };

 useEffect(() => onAuthStateChanged(auth, (u) => (u ? load(u) : r.push('/login'))), []);

 useEffect(() => {
  if (!msg || msg === 'Working...') return;
  const timer = setTimeout(() => setMsg(''), 3500);
  return () => clearTimeout(timer);
 }, [msg]);

 if (st === undefined) {
  return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center gap-3 bg-slate-50 text-slate-500">
       <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
       <p className="text-sm font-medium">Loading your store dashboard...</p>
      </div>
  );
 }

 if (st === false) {
  return (
      <div className="grid min-h-screen w-full place-items-center bg-slate-50 p-6">
       <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-base font-semibold text-slate-800">No store found for this account.</p>
        <button
            onClick={() => signOut(auth).then(() => r.push('/login'))}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
         Back to Login
        </button>
       </div>
      </div>
  );
 }

 const live = isLive(st);
 const url = typeof location !== 'undefined' ? location.origin + '/' + st.id : '';

 const run = async (fn) => {
  setMsg('Working...');
  try {
   await fn();
   setMsg('Saved ✓');
  } catch (e) {
   setMsg(e.message);
  }
 };

 const saveStore = () =>
     run(() =>
         updateDoc(doc(db, 'stores', st.id), {
          name: st.name,
          whatsapp: String(st.whatsapp).replace(/\D/g, ''),
          description: st.description || '',
          logo: st.logo || '',
          banner: st.banner || '',
          color: st.color || '#059669',
          facebook: st.facebook || '',
          instagram: st.instagram || '',
          tiktok: st.tiktok || '',
          maps: st.maps || '',
          delivery: Number(st.delivery) || 0,
          freeOver: Number(st.freeOver) || 0,
          coupons: st.coupons || '',
          isOpen: st.isOpen !== false,
         })
     );

 const pick = (k, max) => (e) => {
  const f = e.target.files[0];
  if (f)
   run(async () => {
    const u = await upload(f, max);
    setSt((s) => ({ ...s, [k]: u }));
   });
 };

 const saveP = () =>
     run(async () => {
      if (!ed.id && ps.length >= st.plan)
       throw new Error(`Plan limit reached (${st.plan} products)`);
      const d = {
       name: ed.name,
       price: Number(ed.price),
       salePrice: Number(ed.salePrice) || 0,
       category: (ed.category || '').trim(),
       description: ed.description || '',
       inStock: ed.inStock !== false,
       images: ed.images || [],
       variants: t2v(ed.vt || ''),
       updatedAt: Date.now(),
      };
      if (ed.id) {
       await setDoc(doc(db, 'stores', st.id, 'products', ed.id), d);
       setPs(ps.map((p) => (p.id === ed.id ? { id: ed.id, ...d } : p)));
      } else {
       const n = await addDoc(collection(db, 'stores', st.id, 'products'), d);
       setPs([...ps, { id: n.id, ...d }]);
      }
      setEd(null);
     });

 const toggle = (p) =>
     run(async () => {
      await updateDoc(doc(db, 'stores', st.id, 'products', p.id), { inStock: !p.inStock });
      setPs(ps.map((x) => (x.id === p.id ? { ...x, inStock: !p.inStock } : x)));
     });

 const del = (p) =>
     confirm('Delete this product?') &&
     run(async () => {
      await deleteDoc(doc(db, 'stores', st.id, 'products', p.id));
      setPs(ps.filter((x) => x.id !== p.id));
     });

 const addImg = (e) => {
  const fs = [...e.target.files].slice(0, 4 - (ed.images || []).length);
  run(async () => {
   const u = [];
   for (const f of fs) u.push(await upload(f));
   setEd((x) => ({ ...x, images: [...(x.images || []), ...u] }));
  });
 };

 const setOS = (o, status) =>
     run(async () => {
      await updateDoc(doc(db, 'stores', st.id, 'orders', o.id), { status });
      setOs(os.map((x) => (x.id === o.id ? { ...x, status } : x)));
     });

 const slip = (e) => {
  const f = e.target.files[0];
  if (f)
   run(async () => {
    const u = await upload(f, 1400);
    const d = { slug: st.id, month: pm, slip: u, status: 'pending', createdAt: Date.now() };
    const n = await addDoc(collection(db, 'payreqs'), d);
    setRq([...rq, { id: n.id, ...d }]);
   });
 };

 const sd = new Date();
 sd.setHours(0, 0, 0, 0);
 const md = new Date(sd.getFullYear(), sd.getMonth(), 1).getTime();
 const okO = os.filter((o) => o.status !== 'cancelled');
 const today = okO.filter((o) => o.createdAt >= sd.getTime());
 const month = okO.filter((o) => o.createdAt >= md);
 const sum = (a) => a.reduce((x, o) => x + o.total, 0);
 const cats = [...new Set(ps.map((p) => p.category).filter(Boolean))];
 const newOrdersCount = os.filter((o) => o.status === 'new').length;

 const filteredOrders =
     orderFilter === 'all' ? os : os.filter((o) => o.status === orderFilter);

 const filteredProducts = ps.filter(
     (p) =>
         p.name.toLowerCase().includes(prodSearch.toLowerCase()) &&
         (!prodCat || p.category === prodCat)
 );

 const stCol = {
  new: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
  confirmed: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  delivered: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
 };

 const inputCls =
     'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15';

 const F = (k, p, t = 'text') => (
     <input
         className={inputCls}
         type={t}
         placeholder={p}
         value={st[k] ?? ''}
         onChange={(e) => setSt({ ...st, [k]: e.target.value })}
     />
 );

 return (
     <div
         style={{ '--brand': st.color || '#059669' }}
         className="min-h-screen w-full bg-slate-50/90 text-slate-900 pb-16"
     >
      {/* Floating Status Toast */}
      {msg && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-2xl">
           {msg === 'Working...' ? (
               <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
           ) : msg.includes('✓') ? (
               <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs text-white">
              ✓
            </span>
           ) : (
               <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-xs text-white">
              !
            </span>
           )}
           <span>{msg}</span>
          </div>
      )}

      {/* Sticky Top Merchant Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
       <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
         {st.logo ? (
             <img
                 className="h-10 w-10 shrink-0 rounded-xl border border-slate-200 object-cover shadow-xs"
                 src={st.logo}
                 alt={st.name}
             />
         ) : (
             <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)] text-base font-extrabold text-white">
              {st.name?.charAt(0)?.toUpperCase()}
             </div>
         )}
         <div className="min-w-0">
          <div className="flex items-center gap-2">
           <h1 className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
            {st.name}
           </h1>
           <span
               className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                   live
                       ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                       : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
               }`}
           >
                  <span
                      className={`h-1.5 w-1.5 rounded-full ${
                          live ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                      }`}
                  />
            {live ? 'LIVE' : 'OFFLINE'}
                </span>
          </div>
          <p className="hidden truncate text-xs text-slate-400 sm:block">{url}</p>
         </div>
        </div>

        <div className="flex items-center gap-2">
         <a
             className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 sm:text-sm"
             href={'/' + st.id}
             target="_blank"
             rel="noreferrer"
         >
          <span>View Store</span>
          <span className="text-slate-400">↗</span>
         </a>
         <button
             className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:text-sm"
             onClick={() => signOut(auth).then(() => r.push('/login'))}
         >
          Logout
         </button>
        </div>
       </div>

       {/* Navigation Tabs Bar */}
       <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="-mb-px flex gap-1 overflow-x-auto no-scrollbar">
         {TABS.map((t) => {
          const active = tab === t;
          return (
              <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`group relative flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition ${
                      active
                          ? 'border-emerald-600 text-emerald-700'
                          : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                  }`}
              >
               <span>{t}</span>
               {t === 'Orders' && newOrdersCount > 0 && (
                   <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      {newOrdersCount}
                    </span>
               )}
               {t === 'Products' && (
                   <span
                       className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                           active
                               ? 'bg-emerald-100 text-emerald-800'
                               : 'bg-slate-100 text-slate-600'
                       }`}
                   >
                      {ps.length}/{st.plan}
                    </span>
               )}
              </button>
          );
         })}
        </nav>
       </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
       {/* Global Announcements & Store Status Banners */}
       <div className="mb-6 space-y-2.5">
        {cfg.announcement && (
            <div className="flex items-start gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/80 px-4 py-3 text-sm text-indigo-900">
             <span className="text-base">📢</span>
             <p className="font-medium">{cfg.announcement}</p>
            </div>
        )}

        <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm ${
                live
                    ? 'border-emerald-200/80 bg-emerald-50/70 text-emerald-900'
                    : 'border-amber-200/80 bg-amber-50/80 text-amber-900'
            }`}
        >
         <div className="flex items-center gap-2.5 font-medium">
              <span
                  className={`h-2.5 w-2.5 rounded-full ${
                      live ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
              />
          <span>
                {live ? (
                    <>
                     Store is LIVE:{' '}
                     <a
                         href={url}
                         target="_blank"
                         rel="noreferrer"
                         className="font-bold underline decoration-emerald-400 underline-offset-2"
                     >
                      {url}
                     </a>
                    </>
                ) : st.status === 'pending' ? (
                    'Waiting for admin approval.'
                ) : st.status === 'suspended' ? (
                    'Store suspended. Contact admin.'
                ) : (
                    `Subscription unpaid for ${monthKey()}. Store is hidden — see the Subscription tab.`
                )}
           {st.trialEnds > Date.now() &&
               ` · Free trial ends ${new Date(st.trialEnds).toLocaleDateString()}`}
              </span>
         </div>
         {!live && (
             <button
                 onClick={() => setTab('Subscription')}
                 className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white hover:bg-amber-700"
             >
              Manage Plan →
             </button>
         )}
        </div>
       </div>

       {/* ==================== TAB: ORDERS ==================== */}
       {tab === 'Orders' && (
           <div className="space-y-6">
            {/* KPI Metrics Bento Row */}
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
             {[
              {
               label: "Today's Orders",
               val: today.length,
               sub: 'Active orders today',
               accent: 'text-slate-900',
              },
              {
               label: "Today's Sales",
               val: fmt(sum(today)),
               sub: 'Excludes cancelled',
               accent: 'text-emerald-600',
              },
              {
               label: 'Month Orders',
               val: month.length,
               sub: 'Current billing month',
               accent: 'text-slate-900',
              },
              {
               label: 'Month Sales',
               val: fmt(sum(month)),
               sub: 'Gross monthly revenue',
               accent: 'text-emerald-600',
              },
             ].map((m) => (
                 <div
                     key={m.label}
                     className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition hover:border-slate-300"
                 >
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                   {m.label}
                  </p>
                  <p className={`mt-2 text-2xl font-extrabold tabular-nums sm:text-3xl ${m.accent}`}>
                   {m.val}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{m.sub}</p>
                 </div>
             ))}
            </div>

            {/* Order Status Filter Bar */}
            {os.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                 <div className="flex flex-wrap gap-1.5">
                  {['all', 'new', 'confirmed', 'delivered', 'cancelled'].map((status) => {
                   const count =
                       status === 'all'
                           ? os.length
                           : os.filter((o) => o.status === status).length;
                   const active = orderFilter === status;
                   return (
                       <button
                           key={status}
                           onClick={() => setOrderFilter(status)}
                           className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                               active
                                   ? 'bg-slate-900 text-white shadow-xs'
                                   : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                           }`}
                       >
                        {status} ({count})
                       </button>
                   );
                  })}
                 </div>
                 <span className="text-xs text-slate-400">
                  Showing {filteredOrders.length} of {os.length} orders
                </span>
                </div>
            )}

            {/* Empty State */}
            {!os.length && (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
                 <p className="text-base font-bold text-slate-700">No orders yet</p>
                 <p className="mt-1 text-sm text-slate-500">
                  Share your store link with customers to start receiving WhatsApp orders!
                 </p>
                 <button
                     onClick={() => setTab('Share')}
                     className="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700"
                 >
                  Share Store Link
                 </button>
                </div>
            )}

            {/* Order Cards List */}
            <div className="grid gap-4 lg:grid-cols-2">
             {filteredOrders.map((o) => (
                 <div
                     key={o.id}
                     className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-md"
                 >
                  <div>
                   {/* Order Card Header */}
                   <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-extrabold text-slate-800">
                          #{o.id.slice(0, 5).toUpperCase()}
                        </span>
                     <span
                         className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                             stCol[o.status] || 'bg-slate-100 text-slate-700'
                         }`}
                     >
                          {o.status}
                        </span>
                    </div>
                    <div className="text-right">
                     <p className="text-lg font-extrabold text-slate-900">{fmt(o.total)}</p>
                     <p className="text-[11px] text-slate-400">
                      {new Date(o.createdAt).toLocaleString()}
                     </p>
                    </div>
                   </div>

                   {/* Items Ordered */}
                   <div className="my-3.5 rounded-xl bg-slate-50/90 p-3">
                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                     Order Items
                    </p>
                    <ul className="space-y-1 text-sm text-slate-800">
                     {o.items.map((i, n) => (
                         <li key={n} className="flex items-start justify-between gap-2">
                            <span>
                              <b className="font-bold text-slate-900">{i.qty}×</b> {i.name}
                             {i.vt && (
                                 <span className="ml-1.5 rounded bg-white px-1.5 py-0.5 text-xs text-slate-500 ring-1 ring-slate-200">
                                  {i.vt}
                                </span>
                             )}
                            </span>
                         </li>
                     ))}
                    </ul>
                   </div>

                   {/* Customer Delivery Info */}
                   <div className="space-y-1 text-sm text-slate-600">
                    <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                     <span>{o.customer}</span>
                     <span className="text-slate-300">•</span>
                     <a
                         className="font-bold text-emerald-600 hover:underline"
                         href={'tel:' + o.phone}
                     >
                      {o.phone}
                     </a>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500">
                     {o.address}
                     {o.district ? `, ${o.district}` : ''}
                    </p>
                    {o.note && (
                        <div className="mt-2 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-xs font-medium text-amber-900">
                         📝 {o.note}
                        </div>
                    )}
                   </div>
                  </div>

                  {/* Order Actions Footer */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                   <div className="flex flex-wrap gap-1.5">
                    {['confirmed', 'delivered', 'cancelled']
                        .filter((s) => s !== o.status)
                        .map((s) => (
                            <button
                                key={s}
                                onClick={() => setOS(o, s)}
                                className={`rounded-xl border px-3 py-1.5 text-xs font-bold capitalize transition ${
                                    s === 'cancelled'
                                        ? 'border-slate-200 bg-white text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'
                                }`}
                            >
                             Mark {s}
                            </button>
                        ))}
                   </div>

                   <a
                       className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:brightness-105"
                       href={'https://wa.me/' + o.phone.replace(/\D/g, '').replace(/^0/, '94')}
                       target="_blank"
                       rel="noreferrer"
                   >
                    <span>💬</span>
                    <span>Chat</span>
                   </a>
                  </div>
                 </div>
             ))}
            </div>
           </div>
       )}

       {/* ==================== TAB: PRODUCTS ==================== */}
       {tab === 'Products' && (
           <div className="space-y-5">
            {/* Catalog Header & Plan Quota Bar */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
             <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
               <h2 className="text-lg font-extrabold text-slate-900">Product Catalog</h2>
               <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold text-slate-700">
                    {ps.length} / {st.plan} used
                  </span>
              </div>
              <div className="h-2 w-56 overflow-hidden rounded-full bg-slate-100">
               <div
                   className="h-full rounded-full bg-emerald-600 transition-all"
                   style={{
                    width: `${Math.min(100, Math.round((ps.length / (st.plan || 1)) * 100))}%`,
                   }}
               />
              </div>
             </div>

             <button
                 onClick={() =>
                     setEd({
                      name: '',
                      price: '',
                      salePrice: '',
                      category: '',
                      inStock: true,
                      images: [],
                      vt: '',
                     })
                 }
                 className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
             >
              <span className="text-lg leading-none">+</span>
              <span>Add Product</span>
             </button>
            </div>

            {/* Search & Category Filter */}
            {ps.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                 <input
                     className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none sm:max-w-xs"
                     placeholder="Search products..."
                     value={prodSearch}
                     onChange={(e) => setProdSearch(e.target.value)}
                 />
                 {cats.length > 0 && (
                     <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                      {['', ...cats].map((c) => (
                          <button
                              key={c}
                              onClick={() => setProdCat(c)}
                              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                                  prodCat === c
                                      ? 'bg-slate-900 text-white'
                                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                              }`}
                          >
                           {c || 'All Categories'}
                          </button>
                      ))}
                     </div>
                 )}
                </div>
            )}

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                 {filteredProducts.map((p) => (
                     <div
                         key={p.id}
                         className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition hover:border-slate-300 hover:shadow-md"
                     >
                      <div className="flex gap-4 p-4">
                       <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-100">
                        {p.images?.[0] ? (
                            <img
                                className={`h-full w-full object-cover ${
                                    !p.inStock ? 'opacity-50 grayscale' : ''
                                }`}
                                src={p.images[0]}
                                alt={p.name}
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs font-medium text-slate-400">
                             No img
                            </div>
                        )}
                       </div>

                       <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                         <h3 className="line-clamp-2 text-sm font-bold text-slate-900">{p.name}</h3>
                        </div>
                        <p className="mt-1 text-sm font-extrabold text-emerald-700">
                         {p.salePrice > 0 ? (
                             <>
                              {fmt(p.salePrice)}{' '}
                              <s className="text-xs font-normal text-slate-400">{fmt(p.price)}</s>
                             </>
                         ) : (
                             fmt(p.price)
                         )}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span
                              className={`rounded-full px-2 py-0.5 font-bold ${
                                  p.inStock
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-rose-50 text-rose-700'
                              }`}
                          >
                            {p.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                         {p.category && (
                             <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                              {p.category}
                            </span>
                         )}
                        </div>
                       </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
                       <button
                           onClick={() => toggle(p)}
                           className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                       >
                        {p.inStock ? 'Mark Out' : 'Mark In'}
                       </button>

                       <div className="flex items-center gap-1.5">
                        <button
                            onClick={() => setEd({ ...p, vt: v2t(p.variants) })}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-800 transition hover:border-emerald-300 hover:text-emerald-700"
                        >
                         Edit
                        </button>
                        <button
                            onClick={() => del(p)}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                        >
                         Delete
                        </button>
                       </div>
                      </div>
                     </div>
                 ))}
                </div>
            ) : (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
                 <p className="text-sm font-medium text-slate-500">
                  {ps.length === 0
                      ? 'No products added yet. Click "+ Add Product" to get started.'
                      : 'No matching products found.'}
                 </p>
                </div>
            )}
           </div>
       )}

       {/* ==================== TAB: SETTINGS ==================== */}
       {tab === 'Settings' && (
           <div className="mx-auto max-w-4xl space-y-6">
            {/* Section 1: Store Identity & Availability */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs space-y-4">
             <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">Store Profile & Status</h2>
              <p className="text-xs text-slate-500">
               Basic details customers see at the top of your storefront.
              </p>
             </div>

             <div className="grid gap-4 sm:grid-cols-2">
              <div>
               <label className="mb-1.5 block text-xs font-bold text-slate-700">Store Name</label>
               {F('name', 'Store name')}
              </div>
              <div>
               <label className="mb-1.5 block text-xs font-bold text-slate-700">
                WhatsApp Number
               </label>
               {F('whatsapp', 'WhatsApp (9477xxxxxxx)')}
              </div>
             </div>

             <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
               Store Description
              </label>
              <textarea
                  className={`${inputCls} min-h-[88px]`}
                  placeholder="About your store"
                  value={st.description || ''}
                  onChange={(e) => setSt({ ...st, description: e.target.value })}
              />
             </div>

             <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-800">
               <input
                   type="color"
                   className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-0.5"
                   value={st.color || '#059669'}
                   onChange={(e) => setSt({ ...st, color: e.target.value })}
               />
               <div>
                <span>Brand Accent Colour</span>
                <span className="block font-mono text-xs font-normal text-slate-400">
                      {st.color || '#059669'}
                    </span>
               </div>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-2xs">
               <input
                   type="checkbox"
                   className="h-4 w-4 rounded accent-emerald-600"
                   checked={st.isOpen !== false}
                   onChange={(e) => setSt({ ...st, isOpen: e.target.checked })}
               />
               <span>Shop is OPEN (untick to pause orders)</span>
              </label>
             </div>
            </div>

            {/* Section 2: Logo & Cover Banner */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs space-y-4">
             <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">Branding & Media</h2>
              <p className="text-xs text-slate-500">
               Upload your store logo and header cover banner.
              </p>
             </div>

             <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-4">
                  <span className="mb-2 block text-xs font-bold text-slate-700">
                    Logo (Square 1:1)
                  </span>
               <div className="flex items-center gap-4">
                {st.logo ? (
                    <img
                        className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-xs"
                        src={st.logo}
                        alt="Logo"
                    />
                ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-200/70 text-xs text-slate-400">
                     Logo
                    </div>
                )}
                <input
                    type="file"
                    accept="image/*"
                    className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-emerald-700 hover:file:bg-emerald-100"
                    onChange={pick('logo', 400)}
                />
               </div>
              </div>

              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-4">
                  <span className="mb-2 block text-xs font-bold text-slate-700">
                    Banner (Wide 1600×500)
                  </span>
               <input
                   type="file"
                   accept="image/*"
                   className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-emerald-700 hover:file:bg-emerald-100"
                   onChange={pick('banner', 1600)}
               />
               {st.banner && (
                   <img
                       className="mt-3 h-20 w-full rounded-xl border border-slate-200 object-cover"
                       src={st.banner}
                       alt="Banner"
                   />
               )}
              </div>
             </div>
            </div>

            {/* Section 3: Delivery & Coupons */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs space-y-4">
             <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">Delivery & Coupons</h2>
              <p className="text-xs text-slate-500">
               Configure flat shipping fees, free delivery thresholds, and promo codes.
              </p>
             </div>

             <div className="grid gap-4 sm:grid-cols-2">
              <div>
               <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Delivery Fee (Rs)
               </label>
               {F('delivery', 'Delivery fee (Rs)', 'number')}
              </div>
              <div>
               <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Free Delivery Over (Rs, 0 = never)
               </label>
               {F('freeOver', 'Free delivery over (Rs, 0 = never)', 'number')}
              </div>
             </div>

             <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
               Coupons — format: <code className="text-emerald-700">NEW10:10%; SAVE200:200</code>
              </label>
              {F('coupons', 'NEW10:10%; SAVE200:200')}
             </div>
            </div>

            {/* Section 4: Social & Map Links */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs space-y-4">
             <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">Social Media & Location</h2>
              <p className="text-xs text-slate-500">
               Optional links displayed on your storefront header.
              </p>
             </div>

             <div className="grid gap-4 sm:grid-cols-2">
              {F('facebook', 'Facebook page URL')}
              {F('instagram', 'Instagram URL')}
              {F('tiktok', 'TikTok URL')}
              {F('maps', 'Google Maps URL')}
             </div>
            </div>

            {/* Save Button Bar */}
            <div className="flex justify-end">
             <button
                 onClick={saveStore}
                 className="w-full rounded-xl bg-emerald-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700 sm:w-auto"
             >
              Save Settings
             </button>
            </div>
           </div>
       )}

       {/* ==================== TAB: SHARE ==================== */}
       {tab === 'Share' && (
           <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            {/* Direct Link & Social Share Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:p-8">
             <div>
                <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  Storefront URL
                </span>
              <h2 className="mt-3 text-xl font-extrabold text-slate-900">
               Share Your Online Store
              </h2>
              <p className="mt-1 text-sm text-slate-500">
               Put this link in your Instagram bio, TikTok profile, or WhatsApp Business greeting.
              </p>

              <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <span className="truncate font-mono text-xs font-semibold text-emerald-700 sm:text-sm">
                    {url}
                  </span>
               <button
                   onClick={() => {
                    navigator.clipboard.writeText(url);
                    setMsg('Link copied ✓');
                   }}
                   className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
               >
                Copy Link
               </button>
              </div>
             </div>

             <div className="mt-6 space-y-2.5 pt-4 border-t border-slate-100">
              <a
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-sm font-extrabold text-white shadow-xs transition hover:brightness-105"
                  target="_blank"
                  rel="noreferrer"
                  href={'https://wa.me/?text=' + encodeURIComponent(st.name + ' - ' + url)}
              >
               <span>💬</span>
               <span>Share on WhatsApp</span>
              </a>
              <a
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                  target="_blank"
                  rel="noreferrer"
                  href={'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url)}
              >
               <span>Share on Facebook</span>
              </a>
             </div>
            </div>

            {/* Printable QR Code Card */}
            <div className="flex flex-col items-center justify-between rounded-3xl border border-slate-200/90 bg-white p-6 text-center shadow-2xs sm:p-8">
             <div>
                <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  In-Store & Packaging QR
                </span>
              <h2 className="mt-3 text-xl font-extrabold text-slate-900">Scan to Order</h2>
              <p className="mt-1 text-sm text-slate-500">
               Print this QR code for counter stands, flyers, and delivery parcels.
              </p>
             </div>

             {qr && (
                 <div className="my-5 rounded-3xl border-2 border-slate-100 bg-white p-4 shadow-sm">
                  <img className="mx-auto h-52 w-52" src={qr} alt="Store QR Code" />
                  <p className="mt-2 text-xs font-extrabold tracking-wide text-slate-800">
                   {st.name}
                  </p>
                 </div>
             )}

             <a
                 className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
                 download={st.id + '-qr.png'}
                 href={qr}
             >
              Download QR Code (PNG)
             </a>
            </div>
           </div>
       )}

       {/* ==================== TAB: SUBSCRIPTION ==================== */}
       {tab === 'Subscription' && (
           <div className="mx-auto max-w-4xl space-y-6">
            {/* Current Plan Summary */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
             <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Current Subscription
                  </span>
               <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                {st.plan} Products Plan
               </h2>
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
               <div className="rounded-xl bg-slate-50 px-4 py-2.5 ring-1 ring-slate-200/70">
                <span className="block text-[11px] text-slate-400">Paid Until</span>
                <b className="font-extrabold text-slate-900">{st.paidMonth || '—'}</b>
               </div>
               {st.trialEnds > 0 && (
                   <div className="rounded-xl bg-amber-50 px-4 py-2.5 ring-1 ring-amber-200/70">
                    <span className="block text-[11px] text-amber-700">Trial Ends</span>
                    <b className="font-extrabold text-amber-900">
                     {new Date(st.trialEnds).toLocaleDateString()}
                    </b>
                   </div>
               )}
              </div>
             </div>

             {cfg.bank && (
                 <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                   Bank Transfer Details
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
                    {cfg.bank}
                  </pre>
                 </div>
             )}
            </div>

            {/* Upload Payment Slip */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
             <h3 className="text-base font-extrabold text-slate-900">Upload Payment Slip</h3>
             <p className="mt-0.5 text-xs text-slate-500">
              Select the billing month and upload a clear photo or screenshot of your bank receipt.
             </p>

             <div className="mt-4 flex flex-wrap items-center gap-3">
              <input
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
                  type="month"
                  value={pm}
                  onChange={(e) => setPm(e.target.value)}
              />
              <label className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700">
               <span>Choose Slip Image</span>
               <input type="file" accept="image/*" className="hidden" onChange={slip} />
              </label>
             </div>
            </div>

            {/* Payment History List */}
            {rq.length > 0 && (
                <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
                 <h3 className="mb-3 text-base font-extrabold text-slate-900">Payment History</h3>
                 <div className="divide-y divide-slate-100">
                  {[...rq]
                      .sort((a, b) => b.createdAt - a.createdAt)
                      .map((x) => (
                          <div
                              key={x.id}
                              className="flex items-center justify-between gap-3 py-3 text-sm"
                          >
                           <div className="flex items-center gap-3">
                            <span className="font-bold text-slate-900">{x.month}</span>
                            <a
                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                                href={x.slip}
                                target="_blank"
                                rel="noreferrer"
                            >
                             View Slip ↗
                            </a>
                           </div>
                           <span
                               className={`rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
                                   x.status === 'approved'
                                       ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                                       : x.status === 'rejected'
                                           ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                                           : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20'
                               }`}
                           >
                          {x.status}
                        </span>
                          </div>
                      ))}
                 </div>
                </div>
            )}
           </div>
       )}
      </main>

      {/* ==================== MODAL: ADD / EDIT PRODUCT ==================== */}
      {ed && (
          <div
              className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm"
              onClick={() => setEd(null)}
          >
           <div
               className="max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
               onClick={(e) => e.stopPropagation()}
           >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
             <h2 className="text-lg font-extrabold text-slate-900">
              {ed.id ? 'Edit Product' : 'New Product'}
             </h2>
             <button
                 onClick={() => setEd(null)}
                 className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-500 hover:bg-slate-200 hover:text-slate-800"
             >
              ×
             </button>
            </div>

            <div>
             <label className="mb-1 block text-xs font-bold text-slate-700">Product Name</label>
             <input
                 className={inputCls}
                 placeholder="Product name"
                 value={ed.name}
                 onChange={(e) => setEd({ ...ed, name: e.target.value })}
             />
            </div>

            <div className="grid grid-cols-2 gap-3">
             <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Price (Rs)</label>
              <input
                  className={inputCls}
                  type="number"
                  placeholder="Price (Rs)"
                  value={ed.price}
                  onChange={(e) => setEd({ ...ed, price: e.target.value })}
              />
             </div>
             <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
               Sale Price (Optional)
              </label>
              <input
                  className={inputCls}
                  type="number"
                  placeholder="Sale price (optional)"
                  value={ed.salePrice || ''}
                  onChange={(e) => setEd({ ...ed, salePrice: e.target.value })}
              />
             </div>
            </div>

            <div>
             <label className="mb-1 block text-xs font-bold text-slate-700">Category</label>
             <input
                 className={inputCls}
                 list="cats"
                 placeholder="Category (e.g. Dresses)"
                 value={ed.category || ''}
                 onChange={(e) => setEd({ ...ed, category: e.target.value })}
             />
             <datalist id="cats">
              {cats.map((c) => (
                  <option key={c} value={c} />
              ))}
             </datalist>
            </div>

            <div>
             <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
             <textarea
                 className={`${inputCls} min-h-[80px]`}
                 placeholder="Description"
                 value={ed.description || ''}
                 onChange={(e) => setEd({ ...ed, description: e.target.value })}
             />
            </div>

            <div>
             <label className="mb-1 block text-xs font-bold text-slate-700">
              Variations (Optional)
             </label>
             <input
                 className={inputCls}
                 placeholder="Variations e.g. Size:S,M,L; Color:Red,Blue"
                 value={ed.vt}
                 onChange={(e) => setEd({ ...ed, vt: e.target.value })}
             />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800">
             <input
                 type="checkbox"
                 className="h-4 w-4 rounded accent-emerald-600"
                 checked={ed.inStock !== false}
                 onChange={(e) => setEd({ ...ed, inStock: e.target.checked })}
             />
             <span>In stock and available for order</span>
            </label>

            <div>
              <span className="mb-2 block text-xs font-bold text-slate-700">
                Product Images ({(ed.images || []).length}/4)
              </span>
             <div className="flex flex-wrap gap-2.5">
              {(ed.images || []).map((u, i) => (
                  <div key={u + i} className="relative">
                   <img
                       className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
                       src={u}
                       alt=""
                   />
                   <button
                       type="button"
                       className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white shadow"
                       onClick={() =>
                           setEd({ ...ed, images: ed.images.filter((_, j) => j !== i) })
                       }
                   >
                    ×
                   </button>
                  </div>
              ))}

              {(ed.images || []).length < 4 && (
                  <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs font-bold text-slate-500 transition hover:border-emerald-500 hover:text-emerald-600">
                   <span>+ Add</span>
                   <input
                       type="file"
                       accept="image/*"
                       multiple
                       className="hidden"
                       onChange={addImg}
                   />
                  </label>
              )}
             </div>
             <p className="mt-1.5 text-xs text-slate-400">Up to 4 images</p>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
             <button
                 className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                 onClick={() => setEd(null)}
             >
              Cancel
             </button>
             <button
                 className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
                 onClick={saveP}
             >
              Save Product
             </button>
            </div>
           </div>
          </div>
      )}
     </div>
 );
}