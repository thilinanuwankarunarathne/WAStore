'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {onAuthStateChanged,signOut} from 'firebase/auth';
import {collection,getDocs,getDoc,setDoc,doc,updateDoc,addDoc,deleteDoc,query,where} from 'firebase/firestore';
import {auth,db,monthKey,PLANS,fmt,isLive,TRIAL_DAYS} from '../../lib/firebase';
export default function Admin(){
 const r=useRouter();const [ok,setOk]=useState(false);const [ss,setSs]=useState([]);const [pay,setPay]=useState([]);const [reqs,setReqs]=useState([]);const [cfg,setCfg]=useState({announcement:'',bank:''});
 const [m,setM]=useState(monthKey());const [fs,setFs]=useState('all');const [fp,setFp]=useState('all');const [q,setQ]=useState('');const [tab,setTab]=useState('Stores');const [msg,setMsg]=useState('');
 const loadS=async()=>setSs((await getDocs(collection(db,'stores'))).docs.map(d=>({id:d.id,...d.data()})));
 const loadP=async()=>setPay((await getDocs(query(collection(db,'payments'),where('month','==',m)))).docs.map(d=>({id:d.id,...d.data()})));
 const loadR=async()=>setReqs((await getDocs(query(collection(db,'payreqs'),where('status','==','pending')))).docs.map(d=>({id:d.id,...d.data()})));
 useEffect(()=>onAuthStateChanged(auth,async u=>{if(!u)return r.push('/login');const d=await getDoc(doc(db,'users',u.uid));if(d.data()?.role!=='admin')return r.push('/dashboard');setOk(true);loadS();loadR();const c=await getDoc(doc(db,'settings','main'));if(c.exists())setCfg(c.data())}),[]);
 useEffect(()=>{if(ok)loadP()},[ok,m]);
 if(!ok)return <p className="p-20 text-center text-gray-500">Checking access...</p>;
 const paidSet=new Set(pay.map(p=>p.slug));
 const set=async(s,d)=>{await updateDoc(doc(db,'stores',s.id),d);loadS()};
 const approve=s=>set(s,{status:'approved',...(!s.trialEnds&&!s.paidMonth?{trialEnds:Date.now()+TRIAL_DAYS*864e5}:{})});
 const record=async(s,month,amt,reqId)=>{await addDoc(collection(db,'payments'),{slug:s.id,month,amount:Number(amt),createdAt:Date.now()});
  await updateDoc(doc(db,'stores',s.id),{paidMonth:[s.paidMonth||'',month].sort().pop()});if(reqId)await updateDoc(doc(db,'payreqs',reqId),{status:'approved'});loadS();loadP();loadR()};
 const rec=async s=>{const a=prompt(`Amount for ${s.id} (${m})`,PLANS[s.plan]);if(a!==null)record(s,m,a)};
 const remove=async s=>{if(!confirm('Delete '+s.id+' and all products?'))return;for(const p of (await getDocs(collection(db,'stores',s.id,'products'))).docs)await deleteDoc(p.ref);await deleteDoc(doc(db,'stores',s.id));loadS()};
 const rows=ss.filter(s=>(fs==='all'||s.status===fs)&&(fp==='all'||(fp==='paid')===paidSet.has(s.id))&&(s.id+s.name).toLowerCase().includes(q.toLowerCase()));
 const income=pay.reduce((a,p)=>a+p.amount,0);const sc={approved:'bg-emerald-100 text-emerald-700',pending:'bg-amber-100 text-amber-700',suspended:'bg-red-100 text-red-700'};
 return(<main className="mx-auto max-w-6xl p-4">
  <header className="flex items-center justify-between py-3"><b className="text-lg">Super Admin</b><button className="btn btn-ghost btn-sm" onClick={()=>signOut(auth).then(()=>r.push('/login'))}>Logout</button></header>
  <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">{[['Stores',ss.length],['Pending',ss.filter(s=>s.status==='pending').length],['Live now',ss.filter(isLive).length],['Paid '+m,paidSet.size],['Income '+m,fmt(income)]].map(([a,b])=><div key={a} className="card p-4"><p className="text-xs text-gray-500">{a}</p><p className="text-xl font-extrabold">{b}</p></div>)}</div>
  <nav className="mb-4 flex gap-1 rounded-xl bg-white p-1 ring-1 ring-gray-100">{['Stores','Payment slips ('+reqs.length+')','Settings'].map(t=>{const k=t.split(' (')[0].split(' ')[0];return <button key={t} onClick={()=>setTab(k)} className={'rounded-lg px-4 py-2 text-sm font-medium '+(tab===k?'bg-emerald-600 text-white':'text-gray-600')}>{t}</button>})}</nav>
  {msg&&<p className="mb-2 text-sm text-gray-500">{msg}</p>}
  {tab==='Stores'&&<><div className="mb-3 grid gap-2 sm:grid-cols-4"><input className="inp" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/><input className="inp" type="month" value={m} onChange={e=>setM(e.target.value)}/>
   <select className="inp" value={fs} onChange={e=>setFs(e.target.value)}><option value="all">All status</option><option>pending</option><option>approved</option><option>suspended</option></select>
   <select className="inp" value={fp} onChange={e=>setFp(e.target.value)}><option value="all">Paid & unpaid</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option></select></div>
   <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-gray-100"><table className="w-full text-left text-sm"><thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr>{['Store','WhatsApp','Status','Plan',m,'Paid until / trial','Actions'].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>
   {rows.map(s=><tr key={s.id} className="border-t border-gray-100 align-top"><td className="p-3"><a className="font-medium text-emerald-700" href={'/'+s.id} target="_blank">/{s.id}</a><br/>{s.name}</td><td className="p-3">{s.whatsapp}</td><td className="p-3"><span className={'tag '+sc[s.status]}>{s.status}</span>{s.status==='approved'&&!isLive(s)&&<span className="tag ml-1 bg-red-100 text-red-700">expired</span>}</td>
    <td className="p-3"><select className="rounded-lg border p-1" value={s.plan} onChange={e=>set(s,{plan:Number(e.target.value)})}>{Object.keys(PLANS).map(p=><option key={p} value={p}>{p}</option>)}</select></td>
    <td className="p-3">{paidSet.has(s.id)?'✅ Paid':'❌ Unpaid'}</td><td className="p-3 text-xs">{s.paidMonth||'—'}{s.trialEnds>0&&<><br/>trial → {new Date(s.trialEnds).toLocaleDateString()}</>}</td>
    <td className="p-3"><div className="flex flex-wrap gap-1.5">{s.status!=='approved'&&<button className="btn btn-sm" onClick={()=>approve(s)}>{s.status==='pending'?'Approve (+trial)':'Unsuspend'}</button>}{s.status==='approved'&&<button className="btn btn-ghost btn-sm" onClick={()=>set(s,{status:'suspended'})}>Suspend</button>}<button className="btn btn-sm" onClick={()=>rec(s)}>Record payment</button><button className="btn btn-danger btn-sm" onClick={()=>remove(s)}>Remove</button></div></td></tr>)}
   </tbody></table></div></>}
  {tab==='Payment'&&<div className="space-y-2">{!reqs.length&&<p className="card text-center text-gray-500">No pending slips.</p>}{reqs.map(x=>{const s=ss.find(y=>y.id===x.slug);return s&&<div key={x.id} className="card flex flex-wrap items-center gap-3 p-3 text-sm"><b>/{x.slug}</b><span>{x.month}</span><a className="text-emerald-600" href={x.slip} target="_blank">View slip ↗</a><span className="flex-1"/>
   <button className="btn btn-sm" onClick={()=>record(s,x.month,PLANS[s.plan],x.id)}>Approve ({fmt(PLANS[s.plan])})</button><button className="btn btn-danger btn-sm" onClick={async()=>{await updateDoc(doc(db,'payreqs',x.id),{status:'rejected'});loadR()}}>Reject</button></div>})}</div>}
  {tab==='Settings'&&<div className="card max-w-xl space-y-3"><div><span className="lbl">Announcement shown to all sellers</span><textarea className="inp" value={cfg.announcement||''} onChange={e=>setCfg({...cfg,announcement:e.target.value})}/></div>
   <div><span className="lbl">Bank / payment details shown on sellers' Subscription tab</span><textarea className="inp min-h-[100px]" value={cfg.bank||''} onChange={e=>setCfg({...cfg,bank:e.target.value})}/></div>
   <button className="btn" onClick={async()=>{await setDoc(doc(db,'settings','main'),{announcement:cfg.announcement||'',bank:cfg.bank||''});setMsg('Saved ✓')}}>Save</button></div>}
  <p className="mt-4 text-xs text-gray-400">Stores auto-hide when the trial has ended and "Paid until" is earlier than the current month.</p>
 </main>);
}
