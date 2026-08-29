import Link from 'next/link';
import { Sparkles, Shirt, ArrowRight, CloudRain, Wand2 } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-white to-blue-50 -z-10" />
        <div className="absolute top-0 right-0 p-32 opacity-5 translate-x-1/2 -translate-y-1/4 pointer-events-none">
          <Sparkles className="w-96 h-96 text-purple-900" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-8">
            Your AI-Powered <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
              Personal Stylist
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-gray-600 mb-12">
            Upload your wardrobe, let Gemini analyze your clothes, and instantly generate weather-aware outfits for any occasion.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/wardrobe" 
              className="w-full sm:w-auto px-8 py-4 bg-black text-white rounded-full font-medium text-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-gray-300"
            >
              <Shirt className="w-5 h-5" />
              Upload Clothes
            </Link>
            <Link 
              href="/studio" 
              className="w-full sm:w-auto px-8 py-4 bg-purple-100 text-purple-700 rounded-full font-medium text-lg hover:bg-purple-200 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-purple-100"
            >
              <Wand2 className="w-5 h-5" />
              Style an Outfit <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-24 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <CloudRain className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Weather-Aware</h3>
              <p className="text-gray-600">
                Automatically fetches live local weather to ensure your outfit is perfect for the temperature and conditions.
              </p>
            </div>
            
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6">
                <Wand2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Gemini Vision AI</h3>
              <p className="text-gray-600">
                Snap a picture of your clothes. Gemini automatically tags the category, color, fit, and pattern in seconds.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-pink-100 text-pink-600 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Scoring Engine</h3>
              <p className="text-gray-600">
                Our custom heuristic algorithm filters thousands of combinations before Gemini hand-picks the perfect match.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
