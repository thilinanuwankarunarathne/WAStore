export async function POST(req){
 const {token}=await req.json();
 const r=await fetch('https://www.google.com/recaptcha/api/siteverify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret:process.env.RECAPTCHA_SECRET,response:token||''})});
 const j=await r.json();return Response.json({ok:!!j.success});
}
