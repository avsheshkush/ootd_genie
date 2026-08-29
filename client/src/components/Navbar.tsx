'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/api';
import { User } from '@supabase/supabase-js';
import { Sparkles, Shirt, Heart, LogIn, LogOut, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Get initial session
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

    // Listen for auth changes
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

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 mr-2">
              <Sparkles className="h-6 w-6 text-purple-600 animate-pulse" />
              <span className="font-bold text-xl text-gray-900 tracking-tight">OOTD Genie</span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:ml-6 md:flex md:space-x-4">
              <Link 
                href="/wardrobe" 
                className={`inline-flex items-center px-3 pt-1 border-b-2 text-sm font-medium gap-2 transition-colors ${
                  isActive('/wardrobe') 
                    ? 'border-purple-600 text-purple-600' 
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <Shirt className="h-4 w-4" /> Digital Closet
              </Link>
              <Link 
                href="/studio" 
                className={`inline-flex items-center px-3 pt-1 border-b-2 text-sm font-medium gap-2 transition-colors ${
                  isActive('/studio') 
                    ? 'border-purple-600 text-purple-600' 
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <Sparkles className="h-4 w-4" /> Styling Studio
              </Link>
              <Link 
                href="/saved" 
                className={`inline-flex items-center px-3 pt-1 border-b-2 text-sm font-medium gap-2 transition-colors ${
                  isActive('/saved') 
                    ? 'border-purple-600 text-purple-600' 
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <Heart className="h-4 w-4" /> Saved Outfits
              </Link>
            </div>
          </div>

          {/* Desktop Right Navigation Actions */}
          <div className="hidden md:flex items-center gap-4">
            {!loading && user ? (
              <div className="flex items-center gap-4">
                {/* Logged in User Icon / Status on Top Right */}
                <div 
                  className="flex items-center gap-2 px-3 py-1 bg-purple-50 hover:bg-purple-100 border border-purple-100 rounded-full transition-all duration-200 cursor-default group relative"
                  title={`Logged in as ${user.email}`}
                >
                  <div className="relative flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {user.email?.[0].toUpperCase() || 'U'}
                    </div>
                    {/* Glowing online status dot */}
                    <span className="absolute -bottom-0.5 -right-0.5 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-green-500 animate-pulse" />
                  </div>
                  <span className="text-xs text-purple-700 font-semibold max-w-[120px] truncate">
                    {user.email?.split('@')[0]}
                  </span>
                  
                  {/* Micro-tooltip on hover */}
                  <div className="absolute right-0 top-9 scale-0 group-hover:scale-100 transition-all duration-100 origin-top-right bg-gray-900 text-white text-[11px] rounded-lg px-2.5 py-1.5 shadow-md whitespace-nowrap z-50">
                    Logged in as <span className="font-semibold text-purple-300">{user.email}</span>
                  </div>
                </div>

                <button
                  onClick={handleSignOut}
                  className="text-gray-500 hover:text-red-600 flex items-center gap-1.5 text-sm font-medium transition-colors py-1.5 px-3 rounded-lg hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            ) : (
              <Link 
                href="/auth" 
                className={`text-gray-500 hover:text-purple-600 flex items-center gap-1.5 text-sm font-medium transition-colors py-1.5 px-3 rounded-lg hover:bg-purple-50 ${
                  isActive('/auth') ? 'text-purple-600 bg-purple-50/50' : ''
                }`}
              >
                <LogIn className="w-4 h-4" /> Account
              </Link>
            )}
          </div>

          {/* Mobile Menu Button (Hamburger) */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-500 hover:text-gray-700 p-2 focus:outline-none cursor-pointer rounded-lg hover:bg-gray-100 transition"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-4 space-y-2 shadow-inner animate-fade-in">
          <Link 
            href="/wardrobe" 
            onClick={() => setIsMobileMenuOpen(false)}
            className={`flex items-center gap-2 py-2.5 px-3 rounded-xl text-base font-semibold transition-colors ${
              isActive('/wardrobe') 
                ? 'bg-purple-50 text-purple-600' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Shirt className="h-5 w-5" /> Digital Closet
          </Link>
          <Link 
            href="/studio" 
            onClick={() => setIsMobileMenuOpen(false)}
            className={`flex items-center gap-2 py-2.5 px-3 rounded-xl text-base font-semibold transition-colors ${
              isActive('/studio') 
                ? 'bg-purple-50 text-purple-600' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Sparkles className="h-5 w-5" /> Styling Studio
          </Link>
          <Link 
            href="/saved" 
            onClick={() => setIsMobileMenuOpen(false)}
            className={`flex items-center gap-2 py-2.5 px-3 rounded-xl text-base font-semibold transition-colors ${
              isActive('/saved') 
                ? 'bg-purple-50 text-purple-600' 
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <Heart className="h-5 w-5" /> Saved Outfits
          </Link>
          
          <div className="border-t border-gray-100 pt-3 mt-2 flex flex-col gap-2">
            {!loading && user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-2 bg-purple-50/50 rounded-xl">
                  <div className="relative flex items-center justify-center flex-shrink-0">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {user.email?.[0].toUpperCase() || 'U'}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 block h-2.5 w-2.5 rounded-full ring-2 ring-white bg-green-500 animate-pulse" />
                  </div>
                  <span className="text-sm text-purple-700 font-semibold truncate">
                    {user.email}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full text-left text-red-600 hover:bg-red-50 flex items-center gap-2 text-base font-semibold py-2.5 px-3 rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              </>
            ) : (
              <Link 
                href="/auth" 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 py-2.5 px-3 rounded-xl text-base font-semibold transition-colors ${
                  isActive('/auth') 
                    ? 'bg-purple-50 text-purple-600' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <LogIn className="w-5 h-5" /> Account / Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
