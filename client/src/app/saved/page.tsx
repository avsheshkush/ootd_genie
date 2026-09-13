'use client';

import { useState, useEffect } from 'react';
import { getSavedOutfits, toggleFavorite, deleteOutfit, logWear } from '@/lib/api';
import { Heart, Trash2, Loader2, Sparkles, Navigation } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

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
    // Optimistic UI update
    setOutfits(prev => prev.map(o => o.id === id ? { ...o, is_favorite: !currentStatus } : o));
    try {
      await toggleFavorite(id, !currentStatus);
    } catch {
      // Revert on error
      setOutfits(prev => prev.map(o => o.id === id ? { ...o, is_favorite: currentStatus } : o));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this outfit?')) return;
    
    // Optimistic update
    const previous = [...outfits];
    setOutfits(prev => prev.filter(o => o.id !== id));
    
    try {
      await deleteOutfit(id);
    } catch {
      // Revert on error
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
      // Optimistic UI: Add a worn flag to the outfit locally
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

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-purple-500" /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Heart className="w-8 h-8 text-pink-500 fill-pink-500" /> Saved Gallery
        </h1>
        <Link href="/studio" className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700 bg-purple-50 px-4 py-2 rounded-full">
          <Navigation className="w-4 h-4" /> Go to Studio
        </Link>
      </div>

      {outfits.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
            <Sparkles className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-medium text-gray-900">Your gallery is empty</h3>
          <p className="text-gray-500">Generate and save some outfits to see them here.</p>
          <Link href="/studio" className="inline-block mt-4 px-6 py-3 bg-black text-brand-base font-medium rounded-xl hover:bg-gray-800 transition-colors">
            Create an Outfit
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
          {outfits.map((outfit) => (
            <div key={outfit.id} className="bg-brand-card rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col group transition-all hover:shadow-md">
              <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 h-40 sm:h-56 md:h-64">
                {outfit.items.slice(0, 4).map((item: any, idx: number) => (
                  <div key={item.id} className="relative w-full h-full bg-brand-card rounded-sm overflow-hidden">
                    {item.image_url ? (
                      <Image src={item.image_url} alt="Item" fill className="object-cover" unoptimized />
                    ) : null}
                  </div>
                ))}
              </div>
              
              <div className="p-4 sm:p-5 flex flex-col flex-grow">
                <div className="flex gap-2 mb-3">
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded-full capitalize">
                    {outfit.occasion}
                  </span>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full capitalize">
                    {outfit.weather_category || 'Mild'}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 line-clamp-3 mb-4 flex-grow italic">
                  "{outfit.styling_rationale}"
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-400 font-medium">
                    {new Date(outfit.created_at).toLocaleDateString()}
                  </span>
                  
                  {outfit._markedWorn ? (
                    <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-md flex items-center gap-1">
                      Worn ✓
                    </span>
                  ) : (
                    <button 
                      onClick={() => handleMarkAsWorn(outfit.id, outfit.items)}
                      disabled={markingId === outfit.id}
                      className="text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
                    >
                      {markingId === outfit.id ? 'Saving...' : 'Mark as Worn'}
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleFavorite(outfit.id, outfit.is_favorite)}
                      className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors shadow-sm cursor-pointer"
                    >
                      <Heart className={`w-5 h-5 ${outfit.is_favorite ? 'fill-pink-500 text-pink-500' : 'text-gray-400'}`} />
                    </button>
                    <button 
                      onClick={() => handleDelete(outfit.id)}
                      className="w-10 h-10 flex items-center justify-center hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 shadow-sm cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
