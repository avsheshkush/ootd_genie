'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  Shirt, Heart, BarChart2, Settings as SettingsIcon,
  LayoutTemplate, ArrowRight, Sparkles
} from 'lucide-react';

// Custom Hanger Icon for the logo
function HangerIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
      <path d="M12 8c-3 0-5.5 1.5-8 4l-1.5 1.5c-1 1-.5 2.5 1 2.5h17c1.5 0 2-1.5 1-2.5L20 12c-2.5-2.5-5-4-8-4Z" />
    </svg>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  const getLinkClasses = (path: string) => {
    const isActive = pathname?.startsWith(path);
    if (isActive) {
      return "flex items-center gap-4 px-5 py-3.5 bg-[#EAE8E3] text-brand-dark rounded-xl font-medium text-sm transition-colors";
    }
    return "flex items-center gap-4 px-5 py-3.5 text-brand-dark/70 hover:text-brand-dark hover:bg-brand-dark/5 rounded-xl font-medium text-sm transition-colors";
  };

  return (
    <aside className="w-[280px] flex-shrink-0 hidden lg:flex flex-col border-r border-brand-dark/5 bg-brand-base relative">
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8 pb-32 hide-scrollbar">
         
         {/* Logo */}
         <Link href="/" className="flex items-center gap-3 px-2 mb-2 focus:outline-none" aria-label="OOTD Genie Home">
           <HangerIcon className="h-6 w-6 text-brand-dark" />
           <span className="font-serif font-bold text-xl text-brand-dark tracking-tight">OOTD Genie</span>
         </Link>
         
         {/* Navigation Links */}
         <nav className="space-y-1">
           <Link href="/wardrobe" className={getLinkClasses('/wardrobe')}>
             <Shirt className="w-[18px] h-[18px]" /> My Wardrobe
           </Link>
           <Link href="/studio" className={getLinkClasses('/studio')}>
             <LayoutTemplate className="w-[18px] h-[18px]" /> Outfits
           </Link>
           <Link href="/favorites" className={getLinkClasses('/favorites')}>
             <Heart className="w-[18px] h-[18px]" /> Favorites
           </Link>
           <Link href="/dashboard" className={getLinkClasses('/dashboard')}>
             <BarChart2 className="w-[18px] h-[18px]" /> Dashboard
           </Link>
           <Link href="/settings" className={getLinkClasses('/settings')}>
             <SettingsIcon className="w-[18px] h-[18px]" /> Settings
           </Link>
         </nav>

         {/* Aesthetic Image Card */}
         <div className="relative rounded-[20px] overflow-hidden aspect-[4/5] shadow-sm border border-brand-dark/5 group">
            <Image 
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500&q=80" 
              alt="Aesthetic setup" 
              fill 
              className="object-cover group-hover:scale-105 transition-transform duration-700" 
              unoptimized
            />
            <div className="absolute inset-0 bg-[#F8F6F2]/30 mix-blend-multiply" />
            <div className="absolute inset-0 p-6 flex items-center justify-center text-center">
               <div className="font-serif italic text-brand-dark text-[28px] leading-[1.1] rotate-[-8deg] drop-shadow-sm">
                 Good<br/>Clothes<br/>Brighter<br/>Days ♡
               </div>
            </div>
         </div>

         {/* CTA Card */}
         <div className="bg-brand-card p-6 rounded-[20px] border border-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] text-left">
           <div className="mb-4">
              <Sparkles className="w-5 h-5 text-brand-dark" />
           </div>
           <h3 className="font-serif text-xl text-brand-dark mb-2">Not sure what<br/>to wear?</h3>
           <p className="text-xs text-brand-dark/60 mb-6 leading-relaxed">Let OOTD Genie style an outfit for you from your wardrobe.</p>
           <Link href="/studio" className="inline-flex items-center justify-center w-full px-4 py-3 bg-brand-dark text-brand-base rounded-full text-sm font-medium hover:bg-brand-dark/90 transition-colors gap-2">
             Create Outfit <ArrowRight className="w-4 h-4" />
           </Link>
         </div>
      </div>

      {/* Footer Quote */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-brand-base via-brand-base to-transparent pointer-events-none">
        <p className="font-serif italic text-sm text-brand-dark/70 leading-relaxed mb-4 pr-4">
          &quot;A well-curated<br/>wardrobe is a form<br/>of self-care.&quot;
        </p>
        <div className="w-6 h-px bg-brand-dark/20 mb-3"></div>
        <p className="text-[10px] font-bold tracking-[0.2em] text-brand-dark/40 uppercase">OOTD GENIE</p>
      </div>
    </aside>
  );
}
