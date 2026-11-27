import {doc,getDoc} from 'firebase/firestore';
import {db} from '../../lib/firebase';
import StoreClient from './StoreClient';
export async function generateMetadata({params}){
 try{const d=await getDoc(doc(db,'stores',params.slug));if(!d.exists())return {};const s=d.data();const img=s.banner||s.logo;const desc=s.description||`Order from ${s.name} on WhatsApp`;
  return {title:s.name,description:desc,openGraph:{title:s.name,description:desc,images:img?[img]:[]},twitter:{card:'summary_large_image'}}}catch{return {}}
}
export default function P({params}){return <StoreClient slug={params.slug}/>}
