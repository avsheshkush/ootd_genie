import Link from 'next/link';
import Image from 'next/image';
import { 
  Sparkles, 
  Heart, 
  BarChart2, 
  ShoppingBag,
  ArrowRight
} from 'lucide-react';

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-brand-base">
      
      {/* 1. Hero Section */}
      <section className="pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center">
            
            {/* Left Hero Column */}
            <div className="space-y-8">
              <div className="text-xs font-bold tracking-[0.2em] text-brand-dark/60 uppercase">
                YOUR WARDROBE. HIGHER POTENTIAL.
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-[5.5rem] font-serif leading-[1.05] text-brand-dark">
                Outfits,<br />
                made effortless.
              </h1>

              <p className="text-lg text-brand-dark/70 max-w-lg leading-relaxed font-sans">
                OOTD Genie uses AI to style outfits from your wardrobe, so you can look and feel your best — every day.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-6 pt-4">
                <Link 
                  href="/auth" 
                  className="w-full sm:w-auto px-8 py-3.5 bg-brand-dark hover:bg-brand-dark/90 text-brand-base rounded-full font-medium text-base transition-colors flex items-center justify-center gap-2 group"
                >
                  Start Styling 
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link 
                  href="/auth" 
                  className="text-brand-dark/70 hover:text-brand-dark font-medium transition-colors"
                >
                  It&apos;s free to get started
                </Link>
              </div>

              <div className="pt-10 grid grid-cols-3 gap-6 border-t border-brand-dark/10">
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-full border border-brand-dark/20 flex items-center justify-center text-brand-dark mb-3">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/><path d="M12 8c-3 0-5.5 1.5-8 4l-1.5 1.5c-1 1-.5 2.5 1 2.5h17c1.5 0 2-1.5 1-2.5L20 12c-2.5-2.5-5-4-8-4Z"/></svg>
                  </div>
                  <div className="font-semibold text-sm text-brand-dark">Your Wardrobe</div>
                  <div className="text-xs text-brand-dark/60">Upload your clothes</div>
                </div>
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-full border border-brand-dark/20 flex items-center justify-center text-brand-dark mb-3">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="font-semibold text-sm text-brand-dark">AI Styled Outfits</div>
                  <div className="text-xs text-brand-dark/60">Get personalized looks</div>
                </div>
                <div className="space-y-2">
                  <div className="w-8 h-8 rounded-full border border-brand-dark/20 flex items-center justify-center text-brand-dark mb-3">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div className="font-semibold text-sm text-brand-dark">A More Confident You</div>
                  <div className="text-xs text-brand-dark/60">Dress smarter, every day</div>
                </div>
              </div>
            </div>

            {/* Right Hero Column: Images */}
            <div className="relative h-[600px] w-full flex justify-end">
              <div className="relative w-[90%] h-full rounded-2xl overflow-hidden">
                <Image 
                  src="/images/hero.jpg" 
                  alt="Aesthetic Wardrobe Rack"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              
              {/* Floating "Today's Look" Card */}
              <div className="absolute top-1/2 -translate-y-1/2 -left-12 sm:left-0 w-64 bg-brand-card rounded-xl shadow-xl shadow-brand-dark/5 p-4 rotate-[-4deg] border border-brand-dark/5">
                <div className="text-sm font-semibold text-brand-dark mb-3">Today&apos;s Look</div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-brand-base h-24 rounded-lg flex items-center justify-center p-2">
                     <Image src="https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&q=80" alt="Top" width={80} height={80} className="object-contain h-full mix-blend-multiply" />
                  </div>
                  <div className="flex flex-col gap-2">
                     <div className="bg-brand-base h-[44px] rounded-lg flex items-center justify-center">
                       <Image src="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80" alt="Earrings" width={30} height={30} className="object-contain mix-blend-multiply" />
                     </div>
                     <div className="bg-brand-base h-[44px] rounded-lg flex items-center justify-center">
                       <Image src="https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&q=80" alt="Bag" width={40} height={40} className="object-contain mix-blend-multiply" />
                     </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-brand-base h-32 rounded-lg flex items-center justify-center p-2">
                     <Image src="https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80" alt="Jeans" width={60} height={100} className="object-contain h-full mix-blend-multiply" />
                  </div>
                  <div className="bg-brand-base h-32 rounded-lg flex items-center justify-center p-2">
                     <Image src="https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&q=80" alt="Shoes" width={80} height={60} className="object-contain mix-blend-multiply" />
                  </div>
                </div>
                
                <div className="absolute -bottom-4 -right-6 bg-brand-card px-4 py-2 rounded-full shadow-lg border border-brand-dark/5 text-xs font-semibold text-brand-dark flex items-center gap-1.5 rotate-[4deg]">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-500" /> Styled for your day
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Features Section */}
      <section id="features" className="py-24 bg-brand-base border-t border-brand-dark/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <div className="text-xs font-bold tracking-[0.2em] text-brand-dark/60 uppercase">STYLE A BRIGHTER YOU</div>
            <h2 className="text-4xl sm:text-5xl font-serif text-brand-dark">More than just outfits.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Sparkles, title: "AI-Powered Styling", desc: "Get outfit ideas tailored to your clothes, occasion and weather." },
              { icon: Heart, title: "Save Your Favourites", desc: "Build a collection of looks you love." },
              { icon: BarChart2, title: "Track & Discover", desc: "See what you wear most and get insights about your style." },
              { icon: ShoppingBag, title: "Shop Smarter", desc: "Get suggestions for pieces your wardrobe is missing." }
            ].map((feature, i) => (
              <div key={i} className="bg-brand-card p-8 rounded-2xl border border-brand-dark/5 flex flex-col items-center sm:items-start text-center sm:text-left space-y-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                <feature.icon className="w-6 h-6 text-brand-dark mb-2" />
                <h3 className="font-semibold text-lg text-brand-dark">{feature.title}</h3>
                <p className="text-sm text-brand-dark/60 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works Section */}
      <section id="how-it-works" className="py-24 bg-brand-base">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20 space-y-4">
            <div className="text-xs font-bold tracking-[0.2em] text-brand-dark/60 uppercase">GET STARTED IN MINUTES</div>
            <h2 className="text-4xl sm:text-5xl font-serif text-brand-dark">How it works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-6 left-[15%] right-[15%] h-px bg-brand-dark/10" />

            {[
              { num: "1", title: "Add Your Clothes", desc: "Upload photos of your wardrobe items." },
              { num: "2", title: "Get Styled by AI", desc: "Receive personalized outfit recommendations." },
              { num: "3", title: "Wear & Repeat", desc: "Save your favourite looks and track your style journey." }
            ].map((step, i) => (
              <div key={i} className="relative flex flex-col items-center text-center space-y-6">
                <div className="w-12 h-12 rounded-full bg-brand-base border border-brand-dark/10 flex items-center justify-center text-lg font-serif z-10">
                  {step.num}
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-brand-dark mb-2">{step.title}</h3>
                  <p className="text-sm text-brand-dark/60 leading-relaxed px-4">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Banner/CTA Section */}
      <section className="py-20 bg-brand-base">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row h-auto md:h-[500px]">
            {/* Left Image */}
            <div className="w-full md:w-1/2 relative h-[400px] md:h-full">
               <Image 
                  src="/images/cta.jpg" 
                  alt="Aesthetic Polaroid Wall"
                  fill
                  className="object-cover"
               />
               <div className="absolute inset-0 bg-black/10" />
               <div className="absolute top-1/4 right-8 font-serif italic text-brand-dark/80 text-xl transform -rotate-3 hidden md:block mix-blend-color-burn">
                 A more<br/>confident you<br/>starts here.<br/>♡
               </div>
            </div>
            
            {/* Right Content Block */}
            <div className="w-full md:w-1/2 bg-brand-accent flex items-center">
              <div className="p-12 md:p-16 lg:p-24 space-y-8 text-white relative h-full flex flex-col justify-center">
                <div className="text-xs font-bold tracking-[0.2em] text-white/70 uppercase">
                  IT&apos;S MORE THAN FASHION
                </div>
                
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif leading-[1.1]">
                  A wardrobe that works for your life.
                </h2>
                
                <p className="text-white/80 text-lg leading-relaxed max-w-md">
                  Whether it&apos;s a busy workday, a weekend getaway or a special night out, OOTD Genie helps you make the most of what you already own.
                </p>
                
                <div className="pt-4">
                  <Link 
                    href="/auth" 
                    className="inline-flex px-8 py-3.5 bg-brand-card text-brand-dark rounded-full font-semibold text-base hover:bg-brand-base transition-colors items-center gap-2"
                  >
                    Start Your Journey <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="absolute bottom-8 right-8 font-serif italic text-white/80 text-lg hidden md:block">
                  Good Outfits<br/>Brighter Days ♡
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Testimonials Section */}
      <section id="about" className="py-24 bg-brand-base">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <div className="text-xs font-bold tracking-[0.2em] text-brand-dark/60 uppercase">REAL PEOPLE. REAL OUTFITS.</div>
            <h2 className="text-4xl sm:text-5xl font-serif text-brand-dark">Loved by wardrobe enthusiasts</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Priya S.", quote: "OOTD Genie has completely changed the way I use my wardrobe. I actually wear my clothes now!", initial: "P" },
              { name: "Arjun M.", quote: "The outfit suggestions are spot on and save me so much time in the morning.", initial: "A" },
              { name: "Meera K.", quote: "It feels like having a personal stylist in my pocket. Highly recommend!", initial: "M" }
            ].map((testimonial, i) => (
              <div key={i} className="bg-brand-card p-8 rounded-2xl border border-brand-dark/5 flex gap-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                <div className="w-10 h-10 rounded-full bg-brand-dark text-brand-base flex items-center justify-center font-semibold shrink-0">
                  {testimonial.initial}
                </div>
                <div className="space-y-3">
                  <p className="text-sm text-brand-dark/80 leading-relaxed">&quot;{testimonial.quote}&quot;</p>
                  <p className="text-xs text-brand-dark/50 font-semibold">{testimonial.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
