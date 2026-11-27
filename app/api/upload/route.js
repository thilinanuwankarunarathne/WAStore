import {adminAuth} from '../../../lib/admin';
export const runtime='nodejs';
export async function POST(req){
 try{
  const tok=(req.headers.get('authorization')||'').replace('Bearer ','');
  const u=await adminAuth.verifyIdToken(tok);
  const f=(await req.formData()).get('file');
  if(!f||f.size>3*1024*1024)return Response.json({error:'File missing or >3MB'},{status:400});
  const path=`${u.uid}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.webp`;
  const r=await fetch(`https://${process.env.BUNNY_STORAGE_HOST}/${process.env.BUNNY_ZONE}/${path}`,{method:'PUT',headers:{AccessKey:process.env.BUNNY_ACCESS_KEY,'Content-Type':'application/octet-stream'},body:Buffer.from(await f.arrayBuffer())});
  if(!r.ok)return Response.json({error:'Bunny upload failed'},{status:502});
  return Response.json({url:`${process.env.NEXT_PUBLIC_CDN_URL}/${path}`});
 }catch(e){return Response.json({error:'Unauthorized'},{status:401})}
}
