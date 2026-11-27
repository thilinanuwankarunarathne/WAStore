# WA Store v2 — ස්ථාපන මාර්ගෝපදේශය (සිංහලෙන්)

## 1. අවශ්‍ය දේ
Node.js 18+, Firebase (Spark free), Bunny.net (Storage + Pull Zone), Google reCAPTCHA v2 (Checkbox), Vercel (free).

## 2. Firebase
1. console.firebase.google.com → Project එකක් හදන්න.
2. Authentication → Email/Password enable.
3. Firestore Database → Create (production mode).
4. Firestore → Rules → `firestore.rules` අන්තර්ගතය paste කර Publish. (**v1 වල සිට upgrade කරනවා නම් අලුත් rules නැවත publish කළ යුතුයි.**)
5. Project settings → Web app → config අගයන් `.env.local` වලට.
6. Project settings → Service accounts → Generate new private key → `client_email`, `private_key` `.env.local` වලට.

## 3. Bunny.net
Storage Zone හදා name = `BUNNY_ZONE`, Password = `BUNNY_ACCESS_KEY`, region host = `BUNNY_STORAGE_HOST` (උදා: `sg.storage.bunnycdn.com`). Pull Zone connect කර URL එක `NEXT_PUBLIC_CDN_URL` වලට.

## 4. reCAPTCHA
google.com/recaptcha/admin → v2 Checkbox → domains: `localhost` + ඔබේ domain. Keys `.env.local` වලට.

## 5. Run
```
cp .env.example .env.local   # අගයන් පුරවන්න
npm install
npm run dev
```

## 6. Super Admin
1. /register හරහා register වන්න.
2. Firestore → `users` → ඔබේ uid → `role` = `admin`.
3. /login → /admin.
4. Admin → Settings tab එකේ "Bank details" සහ "Announcement" පුරවන්න.

## 7. අලුත් features
- **Free trial**: Admin "Approve" කළ විට දින 7ක් (`lib/firebase.js` හි `TRIAL_DAYS`) store එක live වේ.
- **Orders**: සෑම ඇණවුමක්ම Firestore වල save වේ. Seller dashboard → Orders (අද/මාසික විකුණුම්, status, customer chat).
- **Checkout**: Name, phone, address, district, note + delivery fee/free-over + coupon (`NEW10:10%; SAVE200:200`).
- **QR + Share**: Dashboard → Share (QR download, WhatsApp/Facebook share). Product එකක link: `/storename?p=PRODUCT_ID`.
- **SEO / Facebook preview**: store name/description/banner OG tags.
- **භාෂා 3ක්**: Sinhala / Tamil / English (customer ට මාරු කළ හැක).
- **Categories, Sale price, Open/Closed toggle, Social links**.
- **Payment slip upload**: Seller → Subscription → slip upload; Admin → Payment slips → Approve (payment ස්වයංක්‍රීයව record වේ).
- **Admin announcement** සහ bank details.
- **Tailwind CSS** UI.

## 8. Demo stores (marketing)
`demo-fashion` වැනි store එකක් register කර, භාණ්ඩ දමා, approve කර, `.env.local` හි `NEXT_PUBLIC_DEMO_SLUG` දමන්න. Landing page එකේ "Demo store" button එක පෙනේ. `NEXT_PUBLIC_CONTACT_WA` = ඔබේ WhatsApp.

## 9. Deploy (Vercel)
GitHub → Vercel import → env variables. Firebase Auth → Authorized domains වලට domain එක add කරන්න.

## 10. සටහන්
- Product limit (25/50/100) UI එකෙන් පමණක් බලාත්මක කර ඇත.
- Orders public create වන නිසා spam වැළැක්වීමට අවශ්‍ය නම් Firebase App Check එක්කරන්න.
- Reserved URL names: login, register, dashboard, admin, api.
