'use client';

import { useState, useEffect } from 'react';
import { getSavedOutfits, toggleFavorite, deleteOutfit, logWear } from '@/lib/api';
import { Heart, Trash2, Loader2, Sparkles, Plus, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';

export default function SavedGallery() {
  const [outfits, setOutfits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<string | null>(null);

  useEffect(() => {
    loadOutfits();
  }, []);

  const loadOutfits = async () => {
    try {
      const data = await getSavedOutfits();
      setOutfits(data.outfits || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFavorite = async (id: string, currentStatus: boolean) => {
    setOutfits(prev => prev.map(o => o.id === id ? { ...o, is_favorite: !currentStatus } : o));
    try {
      await toggleFavorite(id, !currentStatus);
    } catch {
      setOutfits(prev => prev.map(o => o.id === id ? { ...o, is_favorite: currentStatus } : o));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this outfit?')) return;
    const previous = [...outfits];
    setOutfits(prev => prev.filter(o => o.id !== id));
    try {
      await deleteOutfit(id);
    } catch {
      setOutfits(previous);
      alert('Failed to delete outfit');
    }
  };

  const handleMarkAsWorn = async (outfitId: string, items: any[]) => {
    if (markingId) return;
    setMarkingId(outfitId);
    try {
      const itemIds = items.map(i => i.id);
      await logWear(itemIds);
      setOutfits(prev => prev.map(o => o.id === outfitId ? { ...o, _markedWorn: true } : o));
    } catch (err: any) {
      console.error(err);
      let msg = 'Failed to mark outfit as worn';
      const apiError = err.response?.data?.error;
      if (apiError) {
        if (typeof apiError === 'string') msg = apiError;
        else if (typeof apiError === 'object' && apiError.message) msg = apiError.message;
      }
      alert(msg);
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-brand-base flex">
      {/* LEFT SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-10 lg:p-12 max-w-[1200px] mx-auto space-y-10">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4">
            <div>
              <div className="text-[10px] font-bold tracking-[0.2em] text-brand-dark/60 uppercase mb-4">
                FAVORITES
              </div>
              <h1 className="text-4xl md:text-[56px] font-serif text-brand-dark mb-4 leading-none flex items-center gap-4">
                Saved Gallery
              </h1>
              <p className="text-brand-dark/70 text-[15px] max-w-xl leading-relaxed">
                Your personally curated collection of favorite AI-generated outfits.
              </p>
            </div>
            <Link
              href="/studio"
              className="flex items-center justify-center gap-2 bg-brand-dark text-brand-base px-6 py-3.5 rounded-full hover:bg-brand-dark/90 transition-colors shadow-sm font-medium text-sm flex-shrink-0"
            >
              <Plus size={16} />
              Create Outfit
            </Link>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="animate-spin text-brand-dark w-8 h-8" />
            </div>
          ) : outfits.length === 0 ? (
            <div className="text-center py-24 bg-brand-card rounded-[24px] border border-brand-dark/5">
              <div className="w-16 h-16 bg-brand-base rounded-full flex items-center justify-center mx-auto mb-5 border border-brand-dark/5">
                <Sparkles className="w-6 h-6 text-brand-dark/40" />
              </div>
              <h3 className="text-xl font-serif text-brand-dark mb-2">Your gallery is empty</h3>
              <p className="text-brand-dark/60 text-sm mb-8">Generate and save some outfits to see them here.</p>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 bg-brand-dark text-brand-base px-8 py-3.5 rounded-full hover:bg-brand-dark/90 transition-colors text-sm font-medium shadow-sm"
              >
                <Plus size={16} /> Create an Outfit
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
              {outfits.map((outfit) => (
                <div key={outfit.id} className="group flex flex-col">
                  {/* Image Grid similar to single item aspect-[4/5] */}
                  <div className="relative aspect-[4/5] bg-[#EAEAE8] rounded-[16px] overflow-hidden mb-4 transition-all duration-300 group-hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-1.5 flex flex-col">
                    <div className="w-full h-full rounded-[12px] overflow-hidden relative grid grid-cols-2 gap-1 p-0.5">
                      {outfit.items.slice(0, 4).map((item: any) => (
                        <div key={item.id} className="relative w-full h-full bg-brand-card rounded-[8px] overflow-hidden">
                          {item.image_url ? (
                            <Image 
                              src={item.image_url} 
                              alt="Item" 
                              fill 
                              className="object-contain p-2 mix-blend-multiply" 
                              unoptimized 
                            />
                          ) : null}
                        </div>
                      ))}
                    </div>
                    
                    {/* Hover Actions */}
                    <div className="absolute top-4 left-4">
                      <button 
                        onClick={() => handleFavorite(outfit.id, outfit.is_favorite)}
                        className="w-8 h-8 flex items-center justify-center bg-brand-card text-brand-dark rounded-full hover:shadow-sm transition-all shadow-[0_2px_10px_rgba(0,0,0,0.05)] cursor-pointer"
                      >
                        <Heart className={`w-4 h-4 ${outfit.is_favorite ? 'fill-pink-500 text-pink-500' : ''}`} />
                      </button>
                    </div>
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleDelete(outfit.id)}
                        className="w-8 h-8 flex items-center justify-center bg-brand-card text-red-500 rounded-full hover:shadow-sm transition-all shadow-[0_2px_10px_rgba(0,0,0,0.05)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Meta Details */}
                  <div className="space-y-2 px-1 flex-grow flex flex-col">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-[14px] text-brand-dark capitalize truncate pr-2">
                        {outfit.occasion} Look
                      </h3>
                      <span className="text-[12px] font-medium text-brand-dark/60 bg-brand-dark/5 px-2 py-0.5 rounded-full whitespace-nowrap">
                        {outfit.weather_category || 'Mild'}
                      </span>
                    </div>
                    
                    <p className="text-[12px] text-brand-dark/60 italic line-clamp-2 leading-relaxed flex-grow">
                      "{outfit.styling_rationale}"
                    </p>
                
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] text-brand-dark/40 font-medium">
                        {new Date(outfit.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      {outfit._markedWorn ? (
                        <span className="text-[11px] font-semibold text-green-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Worn
                        </span>
                      ) : (
                        <button 
                          onClick={() => handleMarkAsWorn(outfit.id, outfit.items)}
                          disabled={markingId === outfit.id}
                          className="text-[11px] font-medium text-brand-dark/60 hover:text-brand-dark transition-colors disabled:opacity-50 underline decoration-brand-dark/20 underline-offset-2 cursor-pointer"
                        >
                          {markingId === outfit.id ? 'Saving...' : 'Mark as Worn'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
