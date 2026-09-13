'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/api';
import { User } from '@supabase/supabase-js';
import { LogOut, Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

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

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } catch (err) {
        console.error('Error getting session:', err);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  const isActive = (path: string) => pathname === path;

  // App routes that have their own sidebar layout, or standalone pages like Auth
  const appRoutes = ['/dashboard', '/wardrobe', '/studio', '/favorites', '/settings', '/outfits', '/auth'];
  if (pathname && appRoutes.some(route => pathname.startsWith(route))) {
    return null;
  }

  // For the landing page aesthetic, we will show landing links if on the home page and not logged in
  // Otherwise, we show the app links
  const showLandingLinks = pathname === '/' && !user && !loading;

  return (
    <nav className="bg-transparent absolute top-0 w-full z-40" aria-label="Main Navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24">
          
          {/* Left: Logo */}
          <div className="flex items-center">
            <Link 
              href="/" 
              className="flex items-center gap-3 focus:outline-none" 
              aria-label="OOTD Genie Home"
            >
              <HangerIcon className="h-7 w-7 text-brand-dark" />
              <span className="font-serif font-bold text-2xl text-brand-dark tracking-tight">OOTD Genie</span>
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <div className="hidden md:flex md:space-x-8" role="menubar">
            {showLandingLinks ? (
              <>
                <Link href="/" className="text-brand-dark font-medium text-sm border-b-2 border-brand-dark py-1">Home</Link>
                <Link href="#features" className="text-brand-dark/70 hover:text-brand-dark font-medium text-sm transition-colors py-1">Features</Link>
                <Link href="#how-it-works" className="text-brand-dark/70 hover:text-brand-dark font-medium text-sm transition-colors py-1">How It Works</Link>
                <Link href="#about" className="text-brand-dark/70 hover:text-brand-dark font-medium text-sm transition-colors py-1">About</Link>
              </>
            ) : (
              <>
                <Link href="/dashboard" className={`font-medium text-sm transition-colors py-1 ${isActive('/dashboard') ? 'text-brand-dark border-b-2 border-brand-dark' : 'text-brand-dark/70 hover:text-brand-dark'}`}>Dashboard</Link>
                <Link href="/wardrobe" className={`font-medium text-sm transition-colors py-1 ${isActive('/wardrobe') ? 'text-brand-dark border-b-2 border-brand-dark' : 'text-brand-dark/70 hover:text-brand-dark'}`}>Digital Closet</Link>
                <Link href="/studio" className={`font-medium text-sm transition-colors py-1 ${isActive('/studio') ? 'text-brand-dark border-b-2 border-brand-dark' : 'text-brand-dark/70 hover:text-brand-dark'}`}>Styling Studio</Link>
                <Link href="/favorites" className={`font-medium text-sm transition-colors py-1 ${isActive('/favorites') ? 'text-brand-dark border-b-2 border-brand-dark' : 'text-brand-dark/70 hover:text-brand-dark'}`}>Saved Outfits</Link>
              </>
            )}
          </div>

          {/* Right: Actions */}
          <div className="hidden md:flex items-center gap-6">
            <ThemeToggle />
            {!loading && user ? (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-brand-dark/80">
                  {user.email?.split('@')[0]}
                </span>
                <button
                  onClick={handleSignOut}
                  className="text-brand-dark/70 hover:text-brand-dark flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer focus:outline-none"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-6">
                <Link 
                  href="/auth" 
                  className="text-brand-dark font-medium text-sm hover:text-brand-dark/80 transition-colors"
                >
                  Sign In
                </Link>
                <Link 
                  href="/auth" 
                  className="bg-brand-dark text-brand-base px-6 py-2.5 rounded-full text-sm font-medium hover:bg-brand-dark/90 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-dark"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-brand-dark p-2 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-brand-base px-4 pt-2 pb-6 space-y-2 border-b border-brand-dark/10">
          {!user ? (
            <>
               <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block py-3 text-brand-dark font-medium border-b border-brand-dark/5">Home</Link>
               <Link href="#features" onClick={() => setIsMobileMenuOpen(false)} className="block py-3 text-brand-dark font-medium border-b border-brand-dark/5">Features</Link>
               <Link href="#how-it-works" onClick={() => setIsMobileMenuOpen(false)} className="block py-3 text-brand-dark font-medium border-b border-brand-dark/5">How It Works</Link>
               <div className="pt-4 flex flex-col gap-3">
                 <Link href="/auth" onClick={() => setIsMobileMenuOpen(false)} className="text-center py-3 text-brand-dark font-medium">Sign In</Link>
                 <Link href="/auth" onClick={() => setIsMobileMenuOpen(false)} className="text-center bg-brand-dark text-brand-base py-3 rounded-full font-medium">Get Started</Link>
               </div>
            </>
          ) : (
             <>
               <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="block py-3 text-brand-dark font-medium border-b border-brand-dark/5">Dashboard</Link>
               <Link href="/wardrobe" onClick={() => setIsMobileMenuOpen(false)} className="block py-3 text-brand-dark font-medium border-b border-brand-dark/5">Digital Closet</Link>
               <Link href="/studio" onClick={() => setIsMobileMenuOpen(false)} className="block py-3 text-brand-dark font-medium border-b border-brand-dark/5">Styling Studio</Link>
               <Link href="/favorites" onClick={() => setIsMobileMenuOpen(false)} className="block py-3 text-brand-dark font-medium border-b border-brand-dark/5">Saved Outfits</Link>
               <button onClick={() => { setIsMobileMenuOpen(false); handleSignOut(); }} className="w-full text-left py-3 text-red-700 font-medium mt-2">Sign Out</button>
             </>
          )}
        </div>
      )}
    </nav>
  );
}
