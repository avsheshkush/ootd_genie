'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, CloudSun, ShieldCheck, Cpu, Heart, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  
  // App routes that have their own sidebar layout, or standalone pages like Auth
  const appRoutes = ['/dashboard', '/wardrobe', '/studio', '/saved', '/favorites', '/settings', '/outfits', '/auth'];
  if (pathname && appRoutes.some(route => pathname.startsWith(route))) {
    return null;
  }

  return (
    <footer className="bg-brand-card border-t border-gray-100 text-gray-600" aria-label="Site Footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          
          {/* Brand & Mission */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2 group inline-flex" aria-label="OOTD Genie Home">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                <Sparkles className="w-4 h-4 text-purple-600" />
              </div>
              <span className="font-bold text-lg text-gray-900 tracking-tight">OOTD Genie</span>
            </Link>
            <p className="text-sm text-gray-600 leading-relaxed">
              Your AI-powered personal stylist and digital closet. Weather-aware styling powered by deterministic heuristics and multimodal AI.
            </p>
            {/* Live Operational Status Badge */}
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-gray-50 border border-gray-200/80 rounded-full text-xs font-medium text-gray-700">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider">Features</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/wardrobe" className="hover:text-purple-600 transition-colors duration-200 flex items-center gap-1">
                  Digital Closet
                </Link>
              </li>
              <li>
                <Link href="/studio" className="hover:text-purple-600 transition-colors duration-200 flex items-center gap-1">
                  Styling Studio
                </Link>
              </li>
              <li>
                <Link href="/favorites" className="hover:text-purple-600 transition-colors duration-200 flex items-center gap-1">
                  Saved Outfits
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-purple-600 transition-colors duration-200 flex items-center gap-1">
                  Account Management
                </Link>
              </li>
            </ul>
          </div>

          {/* Architecture & AI Stack */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider">Technology</h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2 text-gray-600">
                <Cpu className="w-4 h-4 text-purple-500 flex-shrink-0" />
                <span>Google Gemini 3.6 Flash</span>
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <CloudSun className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <span>Open-Meteo Climate Engine</span>
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>Supabase Row-Level Security</span>
              </li>
              <li className="flex items-center gap-2 text-gray-600">
                <Sparkles className="w-4 h-4 text-pink-500 flex-shrink-0" />
                <span>Deterministic Scoring Engine</span>
              </li>
            </ul>
          </div>

          {/* Privacy & Design Philosophy */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-gray-900 uppercase tracking-wider">Engineering</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Designed with strict WCAG 2.1 AA accessibility, private signed URLs, and zero-hallucination mathematical filtering before AI selection.
            </p>
            <div className="pt-1 text-xs text-gray-500">
              Private storage &bull; Zero tracking &bull; Encrypted sessions
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-8 mt-8 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} OOTD Genie. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              Crafted with <Heart className="w-3 h-3 text-red-500 fill-red-500 inline" /> for effortless style
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
