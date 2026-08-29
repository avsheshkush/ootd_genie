'use client';

import { useState, useEffect } from 'react';
import { Sparkles, MapPin, Loader2, Save, RotateCcw, AlertCircle, Check, Thermometer, CloudOff } from 'lucide-react';
import { generateOutfit, saveOutfit, getWeatherContext } from '@/lib/api';
import Image from 'next/image';

export default function Studio() {
  const [occasion, setOccasion] = useState('casual');
  const [timeOfDay, setTimeOfDay] = useState('morning');
  const [weatherContext, setWeatherContext] = useState<any>(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [manualClimate, setManualClimate] = useState('mild');

  const [outfit, setOutfit] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [weatherLoading, setWeatherLoading] = useState(true);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          try {
            const data = await getWeatherContext(lat, lon);
            setWeatherContext({ ...data, latitude: lat, longitude: lon });
            setLocationDenied(false);
          } catch (e) {
            console.error('Failed to fetch weather API');
            setLocationDenied(true);
          } finally {
            setWeatherLoading(false);
          }
        },
        () => {
          setLocationDenied(true);
          setWeatherLoading(false);
        }
      );
    } else {
      setLocationDenied(true);
      setWeatherLoading(false);
    }
  }, []);

  const handleGenerate = async (regenerate = false) => {
    setLoading(true);
    setError('');
    setSaved(false);

    let exclude_combinations: string[][] = [];
    if (regenerate && outfit) {
      exclude_combinations = [outfit.items.map((i: any) => i.id)];
    }

    try {
      const payload: any = {
        occasion,
        time_of_day: timeOfDay,
        exclude_combinations
      };

      if (!locationDenied && weatherContext) {
        payload.latitude = weatherContext.latitude;
        payload.longitude = weatherContext.longitude;
      } else {
        payload.manual_climate = manualClimate;
      }

      const data = await generateOutfit(payload);
      setOutfit(data.outfit);
      // Update UI weather card with what the backend actually used
      if (data.outfit.weather_context) {
        setWeatherContext(data.outfit.weather_context);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to generate outfit. Please ensure you have clothes uploaded.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!outfit) return;
    setSaving(true);
    try {
      await saveOutfit({
        item_ids: outfit.items.map((i: any) => i.id),
        occasion: outfit.occasion,
        time_of_day: timeOfDay,
        styling_rationale: outfit.styling_rationale,
        temperature: outfit.weather_context?.temperature,
        weather_category: outfit.weather_context?.classification
      });
      setSaved(true);
    } catch (err) {
      setError('Failed to save outfit.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="flex items-center gap-3">
        <Sparkles className="w-8 h-8 text-purple-500" />
        <h1 className="text-3xl font-bold">Styling Studio</h1>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Controls */}
      <div className="grid md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">Occasion</label>
          <div className="flex flex-wrap gap-2">
            {['daily', 'casual', 'work', 'party', 'date_night', 'formal'].map(occ => (
              <button
                key={occ}
                onClick={() => setOccasion(occ)}
                className={`px-4 py-2 rounded-full text-sm capitalize transition-colors ${occasion === occ ? 'bg-black text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
              >
                {occ.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700">Time of Day</label>
          <div className="flex flex-wrap gap-2">
            {['morning', 'afternoon', 'evening', 'night'].map(tod => (
              <button
                key={tod}
                onClick={() => setTimeOfDay(tod)}
                className={`px-4 py-2 rounded-full text-sm capitalize transition-colors ${timeOfDay === tod ? 'bg-black text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
              >
                {tod}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Weather Context Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-blue-900 mb-1 flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Live Weather Context
          </h3>
          {weatherLoading ? (
            <div className="flex items-center gap-2 text-blue-700 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Locating...
            </div>
          ) : !locationDenied && weatherContext ? (
            <div className="text-blue-800 font-medium text-lg flex items-center gap-2">
              <Thermometer className="w-5 h-5" />
              {weatherContext.temperature}°C, {weatherContext.description}
            </div>
          ) : (
            <div className="text-blue-800 text-sm flex items-center gap-2">
              <CloudOff className="w-4 h-4" /> Location denied. Please select a climate manually.
            </div>
          )}
        </div>

        {(!weatherLoading && locationDenied) && (
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {['hot', 'warm', 'mild', 'cold', 'very_cold'].map(climate => (
              <button
                key={climate}
                onClick={() => setManualClimate(climate)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${manualClimate === climate ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-100'
                  }`}
              >
                {climate.replace('_', ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      {!outfit ? (
        <div className="flex justify-center py-12">
          <button
            onClick={() => handleGenerate()}
            disabled={loading || weatherLoading}
            className="flex items-center gap-2 px-8 py-4 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 disabled:opacity-70 transition-all shadow-lg shadow-purple-200"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {loading ? 'Styling your outfit...' : 'Generate Outfit'}
          </button>
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles className="w-24 h-24" />
            </div>
            <p className="text-purple-900 italic text-lg leading-relaxed relative z-10">
              "{outfit.styling_rationale}"
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {outfit.items.map((item: any) => (
              <div key={item.id} className="h-36 sm:h-48 md:h-64 w-full relative rounded-2xl overflow-hidden shadow-sm group bg-gray-50 border border-gray-100 flex-shrink-0">
                {item.image_url ? (
                  <Image src={item.image_url} alt={item.category} fill className="object-cover" unoptimized />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <div>
                    <span className="text-white text-sm font-medium capitalize block">{item.subtype || item.category}</span>
                    <span className="text-gray-300 text-xs capitalize">{item.color} {item.pattern !== 'solid' ? item.pattern : ''}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => handleGenerate(true)}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 disabled:opacity-70 transition-colors"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RotateCcw className="w-5 h-5" />}
              Try Another
            </button>
            <button
              onClick={handleSave}
              disabled={saving || saved || loading}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 text-white rounded-xl font-medium transition-all ${saved ? 'bg-green-500' : 'bg-black hover:bg-gray-800'
                } disabled:opacity-70`}
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : saved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
              {saved ? 'Saved to Gallery' : 'Save Outfit'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
