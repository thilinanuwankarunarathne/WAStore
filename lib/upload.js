import {auth} from './firebase';
function shrink(file,max=1200){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(new Error('resize failed')),'image/webp',0.82)};img.onerror=()=>rej(new Error('Invalid image'));img.src=URL.createObjectURL(file)})}
export async function upload(file,max){
 const t=await auth.currentUser.getIdToken();const fd=new FormData();fd.append('file',await shrink(file,max));
 const r=await fetch('/api/upload',{method:'POST',headers:{Authorization:'Bearer '+t},body:fd});const j=await r.json();
 if(!r.ok)throw new Error(j.error||'Upload failed');return j.url;
}
