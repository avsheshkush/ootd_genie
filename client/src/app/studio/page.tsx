'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Sparkles, 
  MapPin, 
  Loader2, 
  Thermometer, 
  ArrowRight, 
  Heart,
  ChevronDown,
  RefreshCcw,
  Plus,
  ArrowLeft,
  AlertCircle,
  Check
} from 'lucide-react';
import { generateOutfit, saveOutfit, getWeatherContext } from '@/lib/api';
import Sidebar from '@/components/Sidebar';

const MOCK_SUGGESTIONS = [
  { id: 's1', name: 'Linen Shirt', desc: 'A versatile staple for warmer days.', img: 'https://images.unsplash.com/photo-1596755094514-f87e32f85e23?w=300&q=80' },
  { id: 's2', name: 'White Sneakers', desc: 'Goes with almost everything.', img: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=300&q=80' },
  { id: 's3', name: 'Everyday Tote', desc: 'Functional and stylish.', img: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=300&q=80' },
  { id: 's4', name: 'Classic Sunglasses', desc: 'Instantly elevates your look.', img: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=300&q=80' },
];

export default function Studio() {
  const [occasion, setOccasion] = useState('casual');
  const [weatherContext, setWeatherContext] = useState<any>(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(true);

  const [outfits, setOutfits] = useState<any[]>([]);
  const [selectedOutfitDetails, setSelectedOutfitDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  // We are keeping "Style Mood" and "Color Preference" as static UI for now
  // to match the visual design, as the API only takes occasion and timeOfDay currently.
  const [mood, setMood] = useState('minimal');
  const [colorPref, setColorPref] = useState('any');

  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          try {
            const data = await getWeatherContext(lat, lon);
            setWeatherContext({ ...data, latitude: lat, longitude: lon });
            setLocationDenied(false);
          } catch (e) {
            console.error('Failed to fetch weather API', e);
            setLocationDenied(true);
          } finally {
            setWeatherLoading(false);
          }
        },
        () => {
          setLocationDenied(true);
          setWeatherLoading(false);
        },
        { timeout: 8000 }
      );
    } else {
      setLocationDenied(true);
      setWeatherLoading(false);
    }
  }, []);

  const handleGenerate = async (regenerate = false) => {
    setLoading(true);
    setError('');
    setSavedIds([]);

    let exclude_combinations: string[][] = [];
    if (regenerate && outfits.length > 0) {
      outfits.forEach(outf => {
        if (outf?.items) {
          exclude_combinations.push(outf.items.map((i: any) => i.id));
        }
      });
    }

    try {
      const payload: any = {
        occasion,
        time_of_day: 'afternoon', // Defaulting since removed from new UI
        exclude_combinations,
      };

      if (!locationDenied && weatherContext) {
        payload.latitude = weatherContext.latitude;
        payload.longitude = weatherContext.longitude;
      } else {
        payload.manual_climate = 'mild';
      }

      const data = await generateOutfit(payload);
      if (data.outfits && data.outfits.length > 0) {
        if (data.outfits[0].weather_context) {
          setWeatherContext((prev: any) => ({
            ...prev,
            ...data.outfits[0].weather_context
          }));
        }
        setOutfits(data.outfits);
      }
    } catch (err: any) {
      console.error('Outfit generation error:', err);
      let msg = 'Failed to generate outfit. Please ensure you have clothes uploaded in your Digital Closet.';
      const apiError = err.response?.data?.error;
      if (apiError) {
        if (typeof apiError === 'string') {
          msg = apiError;
        } else if (typeof apiError === 'object' && apiError.message) {
          msg = apiError.message;
        }
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (outfit: any) => {
    if (!outfit || !outfit.items) return;
    setSavingId(outfit.id);
    try {
      await saveOutfit({
        item_ids: outfit.items.map((i: any) => i.id),
        occasion: outfit.occasion,
        time_of_day: 'afternoon',
        styling_rationale: outfit.styling_rationale,
        temperature: outfit.weather_context?.temperature,
        weather_category: outfit.weather_context?.classification,
      });
      setSavedIds(prev => [...prev, outfit.id]);
    } catch (err) {
      console.error('Failed to save outfit:', err);
      setError('Failed to save outfit to your gallery.');
    } finally {
      setSavingId(null);
    }
  };

  const getWeatherDisplay = () => {
    if (weatherLoading) return 'Detecting...';
    if (locationDenied) return 'Manual (Mild)';
    if (weatherContext) return `${weatherContext.temperature}°C • ${weatherContext.classification?.replace('_', ' ') || 'Pleasant'}`;
    return 'Unknown';
  };

  return (
    <div className="min-h-screen bg-brand-base flex">
      {/* LEFT SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
        {/* Top Right Decorative Polaroids */}
        <div className="absolute top-0 right-0 w-[400px] h-[300px] pointer-events-none hidden xl:block opacity-90 z-0">
          <div className="absolute top-10 right-10 flex gap-4">
             {/* Rationale Graphic */}
             <div className="relative rotate-[-6deg] mr-8 mt-12">
               <span className="font-serif italic text-brand-dark text-3xl">Style it<br/>Your way<br/>♡</span>
             </div>
             
             {/* Image 1 */}
             <div className="relative w-28 h-36 bg-brand-card p-2 shadow-lg rotate-[4deg] z-10 border border-black/5 rounded-sm">
                <div className="relative w-full h-full bg-gray-100">
                  <Image src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80" alt="Mood 1" fill className="object-cover" unoptimized />
                </div>
             </div>
             
             {/* Image 2 */}
             <div className="relative w-32 h-40 bg-brand-card p-2.5 shadow-xl rotate-[-3deg] -ml-6 mt-16 z-20 border border-black/5 rounded-sm">
                <div className="relative w-full h-full bg-gray-100">
                  <Image src="https://images.unsplash.com/photo-1434389678232-067fb2172081?w=400&q=80" alt="Mood 2" fill className="object-cover" unoptimized />
                </div>
             </div>
          </div>
        </div>

        <div className="p-6 md:p-10 lg:p-12 max-w-[1300px] mx-auto space-y-12 pb-32 relative z-10">
          
          {/* Header */}
          <div className="pt-4 max-w-2xl">
            <div className="text-[10px] font-bold tracking-[0.2em] text-brand-dark/60 uppercase mb-4">
              YOUR PERSONAL STYLING STUDIO
            </div>
            <h1 className="text-4xl md:text-[64px] font-serif text-brand-dark mb-6 leading-[1.05] tracking-tight">
              Turn your wardrobe<br/>into great outfits.
            </h1>
            <p className="text-brand-dark/70 text-[16px] max-w-xl leading-relaxed">
              Get AI-powered outfit ideas, tailored to your style, mood, weather and occasion.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-start gap-3 text-sm shadow-sm max-w-3xl">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Filter Bar */}
          <div className="flex flex-col xl:flex-row gap-4 bg-brand-card p-4 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-brand-dark/5">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Occasion */}
              <div className="flex flex-col gap-1.5 px-3">
                <label className="text-[11px] font-semibold text-brand-dark/60 ml-1">Occasion</label>
                <div className="flex items-center justify-between bg-[#F8F6F2] hover:bg-[#F0EFEA] transition-colors rounded-xl px-4 py-3 cursor-pointer border border-transparent">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-dark/70" />
                    <select 
                      value={occasion} 
                      onChange={(e) => setOccasion(e.target.value)}
                      className="bg-transparent text-[13px] font-semibold text-brand-dark focus:outline-none appearance-none cursor-pointer w-full capitalize pr-4"
                    >
                      <option value="casual">Casual</option>
                      <option value="work">Work</option>
                      <option value="formal">Formal</option>
                      <option value="date_night">Date Night</option>
                      <option value="party">Party</option>
                    </select>
                  </div>
                  <ChevronDown className="w-4 h-4 text-brand-dark/50 pointer-events-none" />
                </div>
              </div>

              {/* Weather */}
              <div className="flex flex-col gap-1.5 px-3 border-t md:border-t-0 md:border-l border-brand-dark/5 pt-4 md:pt-0">
                <label className="text-[11px] font-semibold text-brand-dark/60 ml-1">Weather</label>
                <div className="flex items-center justify-between bg-[#F8F6F2] hover:bg-[#F0EFEA] transition-colors rounded-xl px-4 py-3 cursor-pointer border border-transparent">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-brand-dark/70" />
                    <span className="text-[13px] font-semibold text-brand-dark truncate pr-4">
                      {getWeatherDisplay()}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-brand-dark/50 pointer-events-none" />
                </div>
              </div>

              {/* Style Mood */}
              <div className="flex flex-col gap-1.5 px-3 border-t lg:border-t-0 lg:border-l border-brand-dark/5 pt-4 lg:pt-0">
                <label className="text-[11px] font-semibold text-brand-dark/60 ml-1">Style Mood</label>
                <div className="flex items-center justify-between bg-[#F8F6F2] hover:bg-[#F0EFEA] transition-colors rounded-xl px-4 py-3 cursor-pointer border border-transparent">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-dark/70" />
                    <select 
                      value={mood} 
                      onChange={(e) => setMood(e.target.value)}
                      className="bg-transparent text-[13px] font-semibold text-brand-dark focus:outline-none appearance-none cursor-pointer w-full pr-4"
                    >
                      <option value="minimal">Minimal & Clean</option>
                      <option value="bold">Bold & Expressive</option>
                      <option value="relaxed">Relaxed & Cozy</option>
                    </select>
                  </div>
                  <ChevronDown className="w-4 h-4 text-brand-dark/50 pointer-events-none" />
                </div>
              </div>

              {/* Color Preference */}
              <div className="flex flex-col gap-1.5 px-3 border-t md:border-t-0 md:border-l border-brand-dark/5 pt-4 md:pt-0">
                <label className="text-[11px] font-semibold text-brand-dark/60 ml-1">Color Preference</label>
                <div className="flex items-center justify-between bg-[#F8F6F2] hover:bg-[#F0EFEA] transition-colors rounded-xl px-4 py-3 cursor-pointer border border-transparent">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-br from-gray-200 via-gray-400 to-gray-600" />
                    <select 
                      value={colorPref} 
                      onChange={(e) => setColorPref(e.target.value)}
                      className="bg-transparent text-[13px] font-semibold text-brand-dark focus:outline-none appearance-none cursor-pointer w-full pr-4"
                    >
                      <option value="any">Any</option>
                      <option value="neutrals">Neutrals</option>
                      <option value="monochrome">Monochrome</option>
                      <option value="colorful">Colorful</option>
                    </select>
                  </div>
                  <ChevronDown className="w-4 h-4 text-brand-dark/50 pointer-events-none" />
                </div>
              </div>

            </div>

            <button
              onClick={() => handleGenerate(false)}
              disabled={loading || weatherLoading}
              className="mt-4 xl:mt-0 xl:w-[200px] h-[64px] bg-[#2C3625] hover:bg-[#2C3625]/90 text-brand-base rounded-[16px] font-semibold text-[14px] flex items-center justify-center gap-2 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-[#2C3625] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Generate Outfits <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>

          {/* Outfits Section */}
          <div className="space-y-6 pt-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-brand-dark/5 pb-4">
              <div>
                <h2 className="text-3xl font-serif text-brand-dark">Your Outfits</h2>
                <p className="text-[14px] text-brand-dark/60 mt-1">Handpicked looks from your wardrobe, styled just for you.</p>
              </div>
              {outfits.length > 0 && (
                <button 
                  onClick={() => handleGenerate(true)}
                  disabled={loading}
                  className="flex items-center gap-2 px-5 py-2.5 bg-brand-card border border-brand-dark/10 rounded-full text-[13px] font-semibold text-brand-dark shadow-sm hover:bg-brand-dark/5 transition-colors disabled:opacity-50"
                >
                  <RefreshCcw className="w-4 h-4" /> Regenerate
                </button>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-brand-card rounded-[24px] p-6 h-[500px] shadow-sm border border-brand-dark/5" />
                ))}
              </div>
            ) : outfits.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {outfits.map((outfit, index) => {
                  const isSaving = savingId === outfit.id;
                  const isSaved = savedIds.includes(outfit.id);
                  
                  return (
                    <div key={outfit.id || index} className="bg-brand-card rounded-[24px] p-5 shadow-sm border border-brand-dark/5 flex flex-col group">
                      <div className="relative aspect-[4/5] bg-[#EAEAE8] rounded-[16px] overflow-hidden mb-5 p-4 flex flex-wrap content-start gap-2">
                        <div className="absolute top-3 left-3 bg-black/10 px-2 py-1 rounded-md text-[11px] font-bold text-black/60 z-10">#{index + 1}</div>
                        
                        {/* Visual collage layout of items */}
                        {outfit.items?.map((item: any, idx: number) => (
                          <div key={item.id || idx} className="relative w-[45%] h-[45%] mix-blend-multiply drop-shadow-sm">
                            {item.image_url ? (
                              <Image src={item.image_url} alt={item.category} fill className="object-contain" unoptimized />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] text-brand-dark/30 bg-black/5 rounded-lg">{item.category}</div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="px-2 flex-1 flex flex-col">
                        <h3 className="font-semibold text-brand-dark text-[17px] mb-1">Generated Look {index + 1}</h3>
                        <p className="text-[13px] text-brand-dark/60 leading-relaxed mb-4 line-clamp-2">
                          {outfit.styling_rationale || `A perfect ${occasion} combination based on your wardrobe.`}
                        </p>
                        
                        <div className="flex flex-wrap gap-2 mb-6">
                          <span className="px-3 py-1 bg-[#F8F6F2] text-brand-dark/70 text-[11px] font-bold rounded-full capitalize">{occasion}</span>
                          <span className="px-3 py-1 bg-[#F8F6F2] text-brand-dark/70 text-[11px] font-bold rounded-full capitalize">{mood.split(' ')[0]}</span>
                          {outfit.score && (
                             <span className="px-3 py-1 bg-[#F8F6F2] text-brand-dark/70 text-[11px] font-bold rounded-full">{outfit.score}% Match</span>
                          )}
                        </div>

                        <div className="space-y-2 mt-auto">
                          <button 
                            onClick={() => handleSave(outfit)}
                            disabled={isSaving || isSaved}
                            className="w-full py-3 bg-[#2C3625] text-brand-base rounded-full text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-[#2C3625]/90 transition-colors shadow-sm disabled:opacity-50"
                          >
                            {isSaved ? <Check className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
                            {isSaved ? 'Saved' : (isSaving ? 'Saving...' : 'Save Look')}
                          </button>
                          <button 
                            onClick={() => setSelectedOutfitDetails(outfit)}
                            className="w-full py-3 bg-transparent border border-brand-dark/20 text-brand-dark rounded-full text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark/5 transition-colors"
                          >
                            View Details <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-brand-card rounded-[24px] p-16 text-center border border-brand-dark/5 shadow-sm">
                <div className="w-20 h-20 bg-[#F8F6F2] rounded-full flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-8 h-8 text-brand-dark" />
                </div>
                <h3 className="text-xl font-serif text-brand-dark mb-2">Ready to style?</h3>
                <p className="text-[14px] text-brand-dark/60 max-w-md mx-auto">
                  Select your preferences above and click Generate to see personalized outfit recommendations.
                </p>
              </div>
            )}
          </div>

          {/* Style Suggestions */}
          <div className="pt-8">
            <div className="flex flex-col xl:flex-row gap-6">
               
               {/* Left: Suggestions Grid */}
               <div className="flex-1 space-y-6">
                 <div className="flex justify-between items-end">
                    <div>
                      <h2 className="text-[26px] font-serif text-brand-dark mb-1">Style Suggestions</h2>
                      <p className="text-[13px] text-brand-dark/60">Not enough options? Here are some suggestions to elevate your wardrobe.</p>
                    </div>
                    <button className="text-[11px] font-bold tracking-wider uppercase text-brand-dark/60 hover:text-brand-dark flex items-center gap-1 transition-colors">
                      View All <ArrowRight className="w-3 h-3" />
                    </button>
                 </div>
                 
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   {MOCK_SUGGESTIONS.map((item) => (
                     <div key={item.id} className="bg-brand-card p-3 rounded-[20px] border border-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col group hover:shadow-md transition-shadow">
                        <div className="relative aspect-square bg-[#F8F6F2] rounded-[14px] overflow-hidden mb-4">
                          <Image src={item.img} alt={item.name} fill className="object-cover mix-blend-multiply p-2 group-hover:scale-105 transition-transform duration-500" unoptimized />
                        </div>
                        <div className="px-1 flex-1 flex flex-col">
                          <h4 className="text-[13px] font-semibold text-brand-dark mb-1">{item.name}</h4>
                          <p className="text-[11px] text-brand-dark/60 leading-snug mb-4">{item.desc}</p>
                          <button className="mt-auto w-full py-2 bg-[#F8F6F2] hover:bg-[#EAE8E3] text-brand-dark rounded-full text-[12px] font-semibold flex items-center justify-center gap-1 transition-colors">
                            <Plus className="w-3 h-3" /> Add
                          </button>
                        </div>
                     </div>
                   ))}
                 </div>
               </div>

               {/* Right: Promotional Card */}
               <div className="xl:w-[320px] relative rounded-[24px] overflow-hidden shadow-sm border border-brand-dark/5 group mt-10 xl:mt-0 flex-shrink-0">
                  <Image src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&q=80" alt="Wardrobe" fill className="object-cover group-hover:scale-105 transition-transform duration-700" unoptimized />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#EAEAE8]/90 via-[#EAEAE8]/60 to-transparent" />
                  <div className="absolute inset-0 p-8 flex flex-col justify-end">
                    <h3 className="font-serif text-3xl text-brand-dark mb-3 leading-[1.1]">Build a better<br/>wardrobe.</h3>
                    <p className="text-[13px] text-brand-dark/70 mb-6 leading-relaxed font-medium">
                      Get smart recommendations for pieces that complement your style.
                    </p>
                    <button className="w-fit px-6 py-3 bg-[#2C3625] text-brand-base rounded-full text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-[#2C3625]/90 transition-colors shadow-sm">
                      Explore Suggestions <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
               </div>
            </div>
          </div>

          {/* Footer Styling Tip */}
          <div className="pt-8">
            <div className="bg-[#F8F6F2] rounded-[24px] p-6 flex items-center justify-between border border-brand-dark/5">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-brand-card rounded-full shadow-sm text-brand-dark">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-brand-dark text-[14px]">Styling Tip</h4>
                  <p className="text-[13px] text-brand-dark/70 mt-0.5">Try pairing oversized tops with fitted bottoms to balance your silhouette.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2.5 bg-brand-card hover:bg-gray-50 rounded-full text-brand-dark shadow-sm border border-brand-dark/5 transition-colors">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button className="p-2.5 bg-brand-card hover:bg-gray-50 rounded-full text-brand-dark shadow-sm border border-brand-dark/5 transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Details Modal */}
      {selectedOutfitDetails && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in" role="dialog">
          <div className="bg-brand-card rounded-[24px] shadow-xl w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedOutfitDetails(null)} 
              className="absolute top-5 right-5 text-brand-dark/50 hover:text-brand-dark p-2 rounded-full hover:bg-brand-dark/5 transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            <h2 className="text-2xl font-serif text-brand-dark mb-2">Outfit Details</h2>
            <p className="text-[14px] text-brand-dark/60 mb-6 max-w-lg leading-relaxed">
              {selectedOutfitDetails.styling_rationale}
            </p>
            
            <div className="space-y-4">
              <h3 className="text-[13px] font-bold uppercase tracking-wider text-brand-dark/60">Pieces</h3>
              {selectedOutfitDetails.items?.map((item: any) => (
                <div key={item.id} className="flex items-center gap-4 p-4 bg-[#F8F6F2] rounded-2xl border border-brand-dark/5">
                  <div className="relative w-16 h-16 bg-[#EAEAE8] rounded-xl overflow-hidden shadow-inner">
                    {item.image_url && <Image src={item.image_url} alt={item.category} fill className="object-contain mix-blend-multiply p-1" unoptimized />}
                  </div>
                  <div>
                    <h4 className="font-semibold text-[15px] text-brand-dark capitalize">{item.primary_color || ''} {item.subtype || item.category}</h4>
                    <p className="text-[13px] text-brand-dark/60 mt-0.5 capitalize">{item.fit || 'unknown'} fit • {item.pattern || 'unknown'} pattern</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 pt-6 border-t border-brand-dark/5 flex justify-end">
              <button 
                onClick={() => setSelectedOutfitDetails(null)} 
                className="px-6 py-2.5 bg-brand-dark text-brand-base rounded-full hover:bg-brand-dark/90 text-[13px] font-semibold transition-all shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
