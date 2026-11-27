import Link from 'next/link';

const demo = process.env.NEXT_PUBLIC_DEMO_SLUG;
const wa = process.env.NEXT_PUBLIC_CONTACT_WA;

const F = [
 ['🛍️', 'ලස්සන වෙළඳසැලක්', 'Logo, banner, භාණ්ඩ 4-image gallery සහිතව විනාඩි කිහිපයෙන්.'],
 ['💬', 'WhatsApp ඇණවුම්', 'Customer ගේ ඇණවුම කෙලින්ම ඔබේ WhatsApp එකට.'],
 ['📊', 'Order history', 'සියලු ඇණවුම්, අද සහ මාසික විකුණුම් dashboard එකේ.'],
 ['🎟️', 'Coupon සහ Sale', 'වට්ටම් කේත, sale මිල, delivery ගාස්තු.'],
 ['📱', 'QR code', 'Shop එකේ ඇලවීමට QR code එක download කරන්න.'],
 ['🌐', 'සිං / தமிழ் / EN', 'Customer ට තමන්ගේ භාෂාවෙන් බලන්න.'],
];

const FAQ = [
 ['Free trial තියෙනවද?', 'ඔව්, අනුමත කළ දා සිට දින 7ක් නොමිලේ.'],
 ['Payment gateway ඕනද?', 'නැහැ. ඇණවුම WhatsApp හරහා යයි, ගෙවීම ඔබ customer සමඟ කතා කරගන්න.'],
 ['මාසික ගෙවීම ගෙවපු නැත්නම්?', 'Store එක ස්වයංක්‍රීයව සැඟවෙයි. ගෙවූ පසු නැවත පෙනේ.'],
];

export default function Home() {
 return (
     <div className="min-h-screen w-full bg-slate-50/70 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
       <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
         <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
           <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z" />
          </svg>
         </div>
         <span className="text-lg font-extrabold tracking-tight text-slate-900">WA Store</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex">
         <a href="#features" className="transition hover:text-emerald-600">
          විශේෂාංග
         </a>
         <a href="#pricing" className="transition hover:text-emerald-600">
          මිල ගණන්
         </a>
         <a href="#faq" className="transition hover:text-emerald-600">
          FAQ
         </a>
        </nav>

        <div className="flex items-center gap-2.5">
         <Link
             href="/login"
             className="rounded-xl px-3.5 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
         >
          Login
         </Link>
         <Link
             href="/register"
             className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.99]"
         >
          ආරම්භ කරන්න
         </Link>
        </div>
       </div>
      </header>

      <main>
       {/* Hero Section */}
       <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-emerald-50/90 via-white to-slate-50/70 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
        {/* Decorative Soft Glow */}
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="mx-auto max-w-7xl">
         <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-white px-4 py-1.5 text-xs font-bold text-emerald-800 shadow-2xs sm:text-sm">
           <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
           <span>Rs 1,000 සිට • දින 7 free trial</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 leading-[1.2] sm:text-5xl lg:text-6xl lg:leading-[1.18]">
           ඔබේ වෙළඳසැල.
           <span className="mt-1 block bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  ඇණවුම් කෙලින්ම WhatsApp එකට.
                </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
           Your shop. Your products. Orders straight to WhatsApp — no complex e-commerce.
          </p>

          {/* Primary CTA Group */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
           <Link
               href="/register"
               className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3.5 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:-translate-y-0.5 hover:bg-emerald-700"
           >
            <span>නොමිලේ ආරම්භ කරන්න</span>
            <span>→</span>
           </Link>

           {demo && (
               <Link
                   href={'/' + demo}
                   className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-base font-bold text-slate-800 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
               >
                <span>Demo store බලන්න</span>
                <span className="text-slate-400">↗</span>
               </Link>
           )}

           <Link
               href="/login"
               className="inline-flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 px-5 py-3.5 text-base font-semibold text-slate-600 transition hover:bg-white hover:text-slate-900"
           >
            Login
           </Link>
          </div>
         </div>

         {/* Visual Flow Preview: Storefront -> Instant WhatsApp Order */}
         <div className="mx-auto mt-14 grid max-w-4xl items-center gap-5 md:grid-cols-2">
          {/* Step 1: Mini Storefront Card */}
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-200/50">
           <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
             <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">
              S
             </div>
             <div>
              <p className="text-sm font-extrabold text-slate-900">Your Online Store</p>
              <p className="text-[11px] font-medium text-emerald-600">● Open · සිං / தமிழ் / EN</p>
             </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                    1. Customer Selects
                  </span>
           </div>

           <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
             <div className="flex h-16 items-center justify-center rounded-xl bg-emerald-100/70 text-2xl">
              👗
             </div>
             <p className="mt-2 truncate text-xs font-bold text-slate-800">Linen Casual Dress</p>
             <p className="text-xs font-extrabold text-emerald-600">Rs 3,450</p>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
             <div className="flex h-16 items-center justify-center rounded-xl bg-amber-100/70 text-2xl">
              👜
             </div>
             <p className="mt-2 truncate text-xs font-bold text-slate-800">Woven Tote Bag</p>
             <p className="text-xs font-extrabold text-emerald-600">Rs 2,200</p>
            </div>
           </div>

           <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white">
            <span>2 Items in Cart</span>
            <span>Checkout →</span>
           </div>
          </div>

          {/* Step 2: Instant WhatsApp Order Message */}
          <div className="rounded-3xl border border-emerald-200/80 bg-[#ECE5DD] p-5 shadow-xl shadow-slate-200/50">
           <div className="flex items-center justify-between pb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1 text-[11px] font-extrabold text-white shadow-2xs">
                    💬 WhatsApp Order
                  </span>
            <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                    2. Instant Notification
                  </span>
           </div>

           <div className="rounded-2xl rounded-tl-sm bg-white p-4 text-xs leading-relaxed text-slate-800 shadow-xs">
            <p className="font-extrabold text-slate-900">*New Order - Your Store*</p>
            <p className="mt-1.5 text-slate-600">
             1. Linen Casual Dress (Size: M) x1 = Rs 3,450
             <br />
             2. Woven Tote Bag x1 = Rs 2,200
            </p>
            <p className="mt-2 border-t border-slate-100 pt-2 font-extrabold text-emerald-700">
             *Total: Rs 5,650*
            </p>
            <p className="mt-1.5 text-[11px] text-slate-500">
             Name: Kasun Perera · 077 123 4567
             <br />
             Address: No. 42, Kandy Road, Colombo
            </p>
           </div>
          </div>
         </div>
        </div>
       </section>

       {/* Features Grid */}
       <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
              Everything You Need
            </span>
         <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          සරලව වෙළඳාම් කරන්න අවශ්‍ය සියල්ල
         </h2>
         <p className="mt-2 text-sm text-slate-500 sm:text-base">
          තාක්ෂණික දැනුමක් අවශ්‍ය නැත — විනාඩි 5න් ඔබේ වෙළඳසැල ආරම්භ කරන්න.
         </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
         {F.map(([icon, title, desc]) => (
             <div
                 key={title}
                 className="group rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-slate-200/50"
             >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-2xl transition group-hover:scale-110 group-hover:bg-emerald-100">
               {icon}
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
             </div>
         ))}
        </div>
       </section>

       {/* Pricing Section */}
       <section id="pricing" className="border-y border-slate-200/80 bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
         <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
                Simple Pricing
              </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
           මිල ගණන්
          </h2>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">
           සියලුම පැකේජ සඳහා දින 7ක නොමිලේ අත්හදා බැලීමක් (Free Trial) හිමිවේ.
          </p>
         </div>

         <div className="mt-12 grid items-stretch gap-6 sm:grid-cols-3">
          {[
           [25, 1000],
           [50, 1750],
           [100, 2500],
          ].map(([n, p], i) => {
           const popular = i === 1;
           return (
               <div
                   key={n}
                   className={`relative flex flex-col justify-between rounded-3xl p-7 transition ${
                       popular
                           ? 'border-2 border-emerald-600 bg-white shadow-2xl shadow-emerald-900/10 sm:-translate-y-2'
                           : 'border border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                   }`}
               >
                {popular && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-4 py-1 text-xs font-extrabold text-white shadow-sm">
                        ජනප්‍රියම (Popular)
                      </span>
                )}

                <div className="text-center">
                 <p className="text-sm font-bold text-slate-500">භාණ්ඩ {n} දක්වා</p>
                 <div className="my-4 flex items-baseline justify-center gap-1">
                        <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                          Rs {p.toLocaleString()}
                        </span>
                  <span className="text-xs font-semibold text-slate-500">/ මසකට</span>
                 </div>

                 <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-left text-xs font-medium text-slate-600 sm:text-sm">
                  <li className="flex items-center gap-2">
                   <span className="font-bold text-emerald-600">✓</span>
                   <span>භාණ්ඩ {n}ක් දක්වා ඇතුළත් කළ හැක</span>
                  </li>
                  <li className="flex items-center gap-2">
                   <span className="font-bold text-emerald-600">✓</span>
                   <span>Unlimited WhatsApp ඇණවුම්</span>
                  </li>
                  <li className="flex items-center gap-2">
                   <span className="font-bold text-emerald-600">✓</span>
                   <span>Store QR Code & Coupon කේත</span>
                  </li>
                  <li className="flex items-center gap-2">
                   <span className="font-bold text-emerald-600">✓</span>
                   <span>සිංහල / தமிழ் / English සහාය</span>
                  </li>
                 </ul>
                </div>

                <Link
                    href="/register"
                    className={`mt-7 block w-full rounded-2xl py-3 text-center text-sm font-extrabold transition ${
                        popular
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700'
                            : 'border border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:text-emerald-700'
                    }`}
                >
                 දින 7ක් නොමිලේ අරඹන්න
                </Link>
               </div>
           );
          })}
         </div>
        </div>
       </section>

       {/* FAQ Section */}
       <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
              Got Questions?
            </span>
         <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
          නිතර අසන ප්‍රශ්න
         </h2>
        </div>

        <div className="space-y-3">
         {FAQ.map(([q, a]) => (
             <details
                 key={q}
                 className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition open:border-emerald-200 open:ring-1 open:ring-emerald-600/10"
             >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-slate-900">
               <span>{q}</span>
               <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-transform duration-200 group-open:rotate-180 group-open:bg-emerald-50 group-open:text-emerald-600">
                    ▾
                  </span>
              </summary>
              <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
               {a}
              </p>
             </details>
         ))}
        </div>
       </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-900 px-4 py-12 text-center text-sm text-slate-400 sm:px-6 lg:px-8">
       <div className="mx-auto max-w-4xl">
        <p className="text-lg font-extrabold text-white">
         අදම ඔබේ WhatsApp වෙළඳසැල ආරම්භ කරන්න
        </p>
        <p className="mt-1 text-xs text-slate-400">
         ප්‍රශ්න තිබේ නම් අපගේ WhatsApp සහාය කණ්ඩායම අමතන්න.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
         <Link
             href="/register"
             className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-500"
         >
          නොමිලේ ආරම්භ කරන්න
         </Link>

         {wa && (
             <a
                 className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#25D366]/20 transition hover:brightness-105"
                 href={'https://wa.me/' + wa}
                 target="_blank"
                 rel="noreferrer"
             >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
               <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
              </svg>
              <span>WhatsApp හරහා අප අමතන්න</span>
             </a>
         )}
        </div>

        <p className="mt-8 border-t border-slate-800 pt-6 text-xs text-slate-500">© WA Store</p>
       </div>
      </footer>
     </div>
 );
}