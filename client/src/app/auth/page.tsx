'use client';

import { useState } from 'react';
import { supabase } from '@/lib/api';
import { Sparkles, Mail, Lock, Loader2, AlertCircle, CheckCircle, Heart, Shirt, BarChart2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import authBg from './auth-bg.png';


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

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/wardrobe');
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage(`Success! A confirmation email has been sent to ${email}. Please check your inbox and verify your email before signing in.`);
        setIsLogin(true);
      }
    } catch (err: any) {
      const errorMsg = err.message || 'An error occurred during authentication.';
      if (errorMsg.includes('Password should contain at least one character of each')) {
        setError('PASSWORD_COMPLEXITY');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-brand-base relative">
      {/* LEFT PANEL */}
      <div className="hidden lg:flex w-[45%] xl:w-[42%] relative flex-col justify-between p-12 overflow-hidden border-r border-brand-dark/5">
        {/* Background Image */}
        <Image
          src={authBg}
          alt="Aesthetic setup"
          fill
          className="object-cover"
          placeholder="blur"
        />
        <div className="absolute inset-0 bg-[#F8F6F2]/30 mix-blend-multiply" />

        {/* Content Container (z-10) */}
        <div className="relative z-10 flex flex-col h-full">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 mb-12 focus:outline-none w-fit" aria-label="OOTD Genie Home">
            <HangerIcon className="h-7 w-7 text-brand-dark" />
            <span className="font-serif font-bold text-2xl text-brand-dark tracking-tight">OOTD Genie</span>
          </Link>

          {/* Top Text */}
          <div className="mt-8">
            <p className="text-[10px] font-bold tracking-[0.2em] text-brand-dark/70 uppercase mb-4">STYLE A BRIGHTER YOU</p>
            <h1 className="text-[52px] xl:text-[64px] font-serif text-brand-dark leading-[1.05] mb-6">
              Confidence<br />looks good<br />on you.
            </h1>
            <p className="text-brand-dark/80 text-[15px] max-w-sm leading-relaxed mb-12 font-medium">
              Organize your wardrobe, get AI-powered outfit ideas and make the most of every day.
            </p>

            {/* Features List */}
            <div className="space-y-6 pl-1">
              <div className="flex items-center gap-5 text-brand-dark">
                <HangerIcon className="w-[22px] h-[22px]" />
                <span className="text-[15px] font-semibold">Your Wardrobe</span>
              </div>
              <div className="flex items-center gap-5 text-brand-dark">
                <Sparkles className="w-[22px] h-[22px] stroke-[1.5]" />
                <span className="text-[15px] font-semibold">AI Styling Assistant</span>
              </div>
              <div className="flex items-center gap-5 text-brand-dark">
                <BarChart2 className="w-[22px] h-[22px] stroke-[1.5]" />
                <span className="text-[15px] font-semibold">Track Your Style</span>
              </div>
              <div className="flex items-center gap-5 text-brand-dark">
                <Heart className="w-[22px] h-[22px] stroke-[1.5]" />
                <span className="text-[15px] font-semibold">A More Confident You</span>
              </div>
            </div>
          </div>

          {/* Floating Card */}
          <div className="absolute bottom-24 right-8 bg-[#F8F6F2]/90 backdrop-blur-sm p-6 pb-8 rounded-sm shadow-xl rotate-[-4deg] border border-brand-dark/5 flex flex-col items-center justify-center">
            <div className="font-serif italic text-brand-dark text-[22px] leading-[1.1] text-center drop-shadow-sm">
              Good<br />Outfits<br />Brighter<br />Days
            </div>
            <Heart className="w-4 h-4 text-brand-dark mt-2" strokeWidth={1.5} />
          </div>

          {/* The bottom quote was removed because it is baked into the provided background image */}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex flex-col bg-brand-base relative overflow-y-auto hide-scrollbar">
        {/* Top Nav Toggle */}
        <div className="absolute top-6 right-6 md:top-8 md:right-8 flex items-center gap-3 z-20">
          <span className="text-[13px] font-medium text-brand-dark/70 hidden sm:block">
            {isLogin ? 'New here?' : 'Already a member?'}
          </span>
          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); setMessage(''); }}
            className="px-6 py-2.5 bg-[#2C3625] text-brand-base rounded-full text-[13px] font-semibold hover:bg-[#2C3625]/90 transition-colors shadow-sm"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>

        {/* Mobile Header (Shows only when Left Panel is hidden) */}
        <div className="lg:hidden w-full p-6 pt-10 flex justify-center">
          <Link href="/" className="flex items-center gap-2 focus:outline-none" aria-label="OOTD Genie Home">
            <HangerIcon className="h-6 w-6 text-brand-dark" />
            <span className="font-serif font-bold text-xl text-brand-dark tracking-tight">OOTD Genie</span>
          </Link>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-lg mx-auto relative mt-10 lg:mt-0">

          {/* Decorative elements - Only visible on very large screens */}
          <div className="absolute -right-[120px] top-[20%] hidden 2xl:block rotate-[-6deg] opacity-80 pointer-events-none">
            <div className="font-serif italic text-brand-dark/60 text-[26px] leading-[1.1] text-center">
              Same<br />Closet<br />New<br />Possibilities
            </div>
            <Heart className="w-4 h-4 text-brand-dark/40 mx-auto mt-2" strokeWidth={1.5} />
          </div>

          <div className="absolute -right-[100px] bottom-[15%] hidden 2xl:block rotate-[5deg] bg-brand-card p-2 pb-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-brand-dark/5 pointer-events-none">
            <div className="relative w-[110px] h-[130px] bg-gray-100 mb-3 border border-brand-dark/5">
              <Image src="https://images.unsplash.com/photo-1550614000-4b95d4668b5a?w=400&q=80" fill className="object-cover" alt="Closet" unoptimized />
            </div>
            <div className="font-serif italic text-brand-dark/70 text-[14px] leading-tight text-center">
              Good<br />Style<br />Brighter<br />Days
            </div>
            <Heart className="w-3 h-3 text-brand-dark/40 mx-auto mt-1.5" />
          </div>

          <div className="w-full flex flex-col items-center text-center">
            <p className="text-[10px] font-bold tracking-[0.2em] text-brand-dark/50 uppercase mb-4">
              {isLogin ? 'WELCOME BACK' : 'JOIN THE CLUB'}
            </p>
            <h2 className="text-[40px] sm:text-[46px] font-serif text-brand-dark mb-3 leading-none">
              {isLogin ? 'Sign in to OOTD Genie' : 'Create an Account'}
            </h2>
            <p className="text-[15px] text-brand-dark/60 mb-10 font-medium">
              {isLogin ? 'Continue your style journey.' : 'Start your digital wardrobe today.'}
            </p>

            {/* Toggle Pills */}
            <div className="w-full max-w-[380px] bg-brand-dark/5 rounded-[20px] p-[6px] flex relative mb-12 shadow-inner">
              {/* Animated background pill */}
              <div
                className={`absolute top-[6px] bottom-[6px] w-[calc(50%-6px)] bg-brand-card rounded-[14px] shadow-sm transition-all duration-300 ease-out ${isLogin ? 'left-[6px]' : 'left-[calc(50%)]'
                  }`}
              />

              <button
                onClick={() => { setIsLogin(true); setError(''); setMessage(''); }}
                className={`relative z-10 flex-1 py-3 text-[13px] font-bold transition-colors ${isLogin ? 'text-brand-dark' : 'text-brand-dark/50 hover:text-brand-dark/70'
                  }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setIsLogin(false); setError(''); setMessage(''); }}
                className={`relative z-10 flex-1 py-3 text-[13px] font-bold transition-colors ${!isLogin ? 'text-brand-dark' : 'text-brand-dark/50 hover:text-brand-dark/70'
                  }`}
              >
                Create Account
              </button>
            </div>

            {message && (
              <div className="w-full max-w-[380px] mb-6 p-4 bg-[#5D6856]/10 text-[#2C3625] border border-[#5D6856]/20 rounded-xl flex gap-3 text-[13px] leading-relaxed items-start text-left shadow-sm">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="font-semibold">{message}</p>
              </div>
            )}

            <form onSubmit={handleAuth} className="w-full max-w-[380px] space-y-5 text-left">
              <div className="space-y-2">
                <label className="text-[13px] font-bold text-brand-dark ml-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-brand-dark/40" strokeWidth={2} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-[46px] pr-4 py-3.5 bg-brand-base border border-brand-dark/10 rounded-2xl focus:ring-1 focus:ring-brand-dark/30 focus:border-brand-dark/30 transition-all outline-none text-[14px] font-medium text-brand-dark placeholder:text-brand-dark/30 placeholder:font-medium shadow-sm hover:border-brand-dark/20"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[13px] font-bold text-brand-dark ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-brand-dark/40" strokeWidth={2} />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-[46px] pr-[46px] py-3.5 bg-brand-base border border-brand-dark/10 rounded-2xl focus:ring-1 focus:ring-brand-dark/30 focus:border-brand-dark/30 transition-all outline-none text-[14px] font-medium text-brand-dark placeholder:text-brand-dark/30 placeholder:font-medium shadow-sm hover:border-brand-dark/20"
                    placeholder="Enter your password"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-dark/40 hover:text-brand-dark/70 transition-colors focus:outline-none"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" strokeWidth={2} />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" strokeWidth={2} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="w-full p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3 text-[13px] text-left shadow-sm border border-red-100">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div className="font-medium">
                    {error === 'PASSWORD_COMPLEXITY' ? (
                      <div className="flex flex-col space-y-1">
                        <span>Password must include:</span>
                        <ul className="list-disc pl-4 space-y-0.5 opacity-90">
                          <li>At least one uppercase letter</li>
                          <li>At least one lowercase letter</li>
                          <li>At least one number</li>
                        </ul>
                      </div>
                    ) : (
                      <p>{error}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-1 h-5">
                {isLogin && (
                  <a href="#" className="text-[12px] font-bold text-brand-dark/60 hover:text-brand-dark transition-colors">
                    Forgot password?
                  </a>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 mt-2 bg-[#2C3625] text-brand-base rounded-full font-semibold text-[14px] hover:bg-[#2C3625]/90 transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-[18px] h-[18px] animate-spin" /> : null}
                {isLogin ? 'Sign In' : 'Create Account'}
                {!loading && <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2.5} />}
              </button>
            </form>

            <div className="w-full max-w-[380px] flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-brand-dark/10"></div>
              <span className="text-[10px] font-bold tracking-[0.15em] text-brand-dark/40 uppercase">Or continue with</span>
              <div className="flex-1 h-px bg-brand-dark/10"></div>
            </div>

            <div className="w-full max-w-[380px] space-y-3.5">
              <button type="button" className="w-full flex items-center justify-center gap-3 py-3.5 bg-brand-card border border-brand-dark/5 rounded-[16px] text-[14px] font-semibold text-brand-dark hover:bg-brand-dark/5 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                Continue with Google
              </button>
              <button type="button" className="w-full flex items-center justify-center gap-3 py-3.5 bg-brand-card border border-brand-dark/5 rounded-[16px] text-[14px] font-semibold text-brand-dark hover:bg-brand-dark/5 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" /></svg>
                Continue with GitHub
              </button>
              <button type="button" className="w-full flex items-center justify-center gap-3 py-3.5 bg-brand-card border border-brand-dark/5 rounded-[16px] text-[14px] font-semibold text-brand-dark hover:bg-brand-dark/5 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M15.42 8.76c-.84.05-1.89-.47-2.54-1.08-.59-.57-1.05-1.42-1.1-2.22 0-.05.05-.09.09-.09.84-.05 1.89.47 2.54 1.08.59.57 1.05 1.42 1.1 2.22 0 .05-.05.09-.09.09zm.42.34c-1.31-.05-2.45.85-3.06.85s-1.56-.8-2.69-.85c-1.46-.05-2.83.8-3.63 2.12-1.6 2.69-.42 6.64 1.13 8.76 1.04 1.37 2.26 2.88 3.77 2.88s1.89-.9 3.63-.9c1.74 0 2.21.94 3.67.94 1.55 0 2.64-1.41 3.48-2.69.94-1.32 1.32-2.64 1.37-2.73-.05-.05-2.54-.99-2.54-3.86 0-2.4 2.03-3.63 2.12-3.67-1.18-1.69-3.01-1.93-3.25-1.93z" /></svg>
                Continue with Apple
              </button>
            </div>

            <p className="mt-10 text-[13.5px] text-brand-dark/70 font-medium">
              {isLogin ? "Don't have an account?" : "Already have an account?"} <button onClick={() => { setIsLogin(!isLogin); setError(''); setMessage(''); }} className="text-brand-dark font-bold hover:underline">{isLogin ? "Sign Up" : "Sign In"}</button>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}
