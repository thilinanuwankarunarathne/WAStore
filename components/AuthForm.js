'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import ReCAPTCHA from 'react-google-recaptcha';
import {createUserWithEmailAndPassword,signInWithEmailAndPassword} from 'firebase/auth';
import {doc,getDoc,writeBatch} from 'firebase/firestore';
import {auth,db,RESERVED} from '../lib/firebase';
export default function AuthForm({mode}){
 const r=useRouter();const reg=mode==='register';
 const [f,setF]=useState({store:'',slug:'',wa:'',email:'',pw:''});const [tok,setTok]=useState('');const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
 const set=k=>e=>setF({...f,[k]:k==='slug'?e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,''):e.target.value});
 const go=async e=>{e.preventDefault();setErr('');if(!tok)return setErr('Please complete the captcha');setBusy(true);
  try{
   const c=await fetch('/api/captcha',{method:'POST',body:JSON.stringify({token:tok})}).then(x=>x.json());if(!c.ok)throw new Error('Captcha failed');
   if(reg){
    if(f.slug.length<3||RESERVED.includes(f.slug))throw new Error('Invalid store URL name');
    if((await getDoc(doc(db,'stores',f.slug))).exists())throw new Error('Store URL already taken');
    const {user}=await createUserWithEmailAndPassword(auth,f.email,f.pw);
    const b=writeBatch(db);
    b.set(doc(db,'users',user.uid),{role:'seller',email:f.email});
    b.set(doc(db,'stores',f.slug),{ownerId:user.uid,name:f.store,whatsapp:f.wa.replace(/\D/g,''),description:'',logo:'',banner:'',color:'#059669',facebook:'',instagram:'',tiktok:'',maps:'',delivery:0,freeOver:0,coupons:'',isOpen:true,status:'pending',plan:25,paidMonth:'',trialEnds:0,createdAt:Date.now()});
    await b.commit();r.push('/dashboard');
   }else{
    const {user}=await signInWithEmailAndPassword(auth,f.email,f.pw);
    const u=await getDoc(doc(db,'users',user.uid));r.push(u.data()?.role==='admin'?'/admin':'/dashboard');
   }
  }catch(x){setErr(x.message.replace('Firebase: ',''));setBusy(false)}
 };
 return(<main className="grid min-h-screen place-items-center bg-gradient-to-br from-emerald-50 to-white p-5"><form className="card w-full max-w-md space-y-3 p-7" onSubmit={go}>
  <Link href="/" className="text-xs text-gray-400">← Home</Link>
  <h1 className="text-2xl font-extrabold">{reg?'Create your store':'Welcome back'}</h1>
  {reg&&<><input className="inp" required placeholder="Store name" value={f.store} onChange={set('store')}/>
  <input className="inp" required placeholder="store-url-name (a-z, 0-9, -)" value={f.slug} onChange={set('slug')}/>
  <input className="inp" required placeholder="WhatsApp number with country code (9477xxxxxxx)" value={f.wa} onChange={set('wa')}/></>}
  <input className="inp" required type="email" placeholder="Email" value={f.email} onChange={set('email')}/>
  <input className="inp" required type="password" minLength={6} placeholder="Password" value={f.pw} onChange={set('pw')}/>
  <ReCAPTCHA sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY} onChange={setTok}/>
  {err&&<p className="text-sm text-red-600">{err}</p>}
  <button className="btn w-full" disabled={busy}>{busy?'Please wait...':reg?'Register':'Login'}</button>
  <p className="text-center text-sm text-gray-500">{reg?<>Have an account? <Link className="text-emerald-600" href="/login">Login</Link></>:<>New seller? <Link className="text-emerald-600" href="/register">Register</Link></>}</p>
 </form></main>);
}
