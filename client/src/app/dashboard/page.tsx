'use client';

import { useState, useEffect } from 'react';
import { getAnalytics, logWear } from '@/lib/api';
import { Loader2, TrendingUp, Sparkles, AlertCircle, Shirt, Target, PieChart as PieChartIcon, Heart, Calendar, ArrowRight, Activity, ChevronDown, BarChart2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line
} from 'recharts';

const BRAND_COLORS = ['#2C3625', '#526A5A', '#A39171', '#D4C5B9', '#856A5D', '#465362', '#EAE8E3'];
const PIE_COLORS = ['#2C3625', '#A39171', '#856A5D', '#465362', '#D4C5B9', '#526A5A'];

const MOCK_WEAR_ACTIVITY = [
  { date: 'Aug 10', wears: 2 },
  { date: 'Aug 14', wears: 5 },
  { date: 'Aug 17', wears: 3 },
  { date: 'Aug 20', wears: 8 },
  { date: 'Aug 24', wears: 4 },
  { date: 'Aug 27', wears: 9 },
  { date: 'Aug 31', wears: 5 },
  { date: 'Sep 3', wears: 11 },
  { date: 'Sep 7', wears: 6 },
];

export default function WardrobeAnalytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingId, setMarkingId] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const result = await getAnalytics();
      setData(result);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
      setError('Could not load your wardrobe analytics. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsWorn = async (id: string) => {
    if (markingId) return;
    setMarkingId(id);
    try {
      await logWear([id]);
      await fetchAnalytics();
    } catch (err: any) {
      console.error('Failed to mark as worn:', err);
      let msg = 'Failed to mark item as worn';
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
    return (
      <div className="min-h-screen bg-brand-base flex">
        <Sidebar />
        <main className="flex-1 p-12 flex justify-center items-center">
          <Loader2 className="animate-spin text-brand-dark w-10 h-10" />
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-brand-base flex">
        <Sidebar />
        <main className="flex-1 p-12 flex flex-col items-center justify-center text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-serif text-brand-dark">Oops</h2>
          <p className="text-brand-dark/60 mt-2">{error}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-base flex">
      {/* LEFT SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
         <div className="p-6 md:p-10 lg:p-12 max-w-[1200px] mx-auto space-y-10 pb-32">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pt-4">
              <div>
                <div className="text-[10px] font-bold tracking-[0.2em] text-brand-dark/60 uppercase mb-4">
                  YOUR WARDROBE ANALYTICS
                </div>
                <h1 className="text-4xl md:text-[56px] font-serif text-brand-dark mb-4 leading-[1.1] tracking-tight">
                  A wardrobe that works for you.
                </h1>
                <p className="text-brand-dark/70 text-[15px] max-w-xl leading-relaxed">
                  Insights from your style journey. Wear more, waste less, feel your best.
                </p>
              </div>
              <button className="flex items-center gap-2 px-5 py-3 bg-brand-card border border-brand-dark/10 rounded-full text-[13px] font-medium text-brand-dark shadow-sm hover:bg-brand-dark/5 transition-colors whitespace-nowrap">
                <Calendar className="w-4 h-4 text-brand-dark/60" /> Last 30 Days <ChevronDown className="w-4 h-4 text-brand-dark/40" />
              </button>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Items */}
              <div className="bg-brand-card p-6 rounded-[20px] border border-brand-dark/5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-4 mb-3">
                  <div className="p-3 bg-[#F8F6F2] rounded-full"><Shirt className="w-5 h-5 text-brand-dark" strokeWidth={1.5} /></div>
                  <div className="text-[32px] leading-none font-medium text-brand-dark">{data.total_items}</div>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[13px] font-semibold text-brand-dark">Total Items</p>
                  <p className="text-[11px] text-brand-dark/50 font-medium mt-1">+2 this month</p>
                </div>
              </div>

              {/* Items Worn */}
              <div className="bg-brand-card p-6 rounded-[20px] border border-brand-dark/5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-4 mb-3">
                  <div className="p-3 bg-[#F8F6F2] rounded-full"><BarChart2 className="w-5 h-5 text-brand-dark" strokeWidth={1.5} /></div>
                  <div className="text-[32px] leading-none font-medium text-brand-dark">{data.worn_items}</div>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[13px] font-semibold text-brand-dark">Items Worn</p>
                  <p className="text-[11px] text-brand-dark/50 font-medium mt-1">{data.wardrobe_utilization}% of your wardrobe</p>
                </div>
              </div>

              {/* Never Worn */}
              <div className="bg-brand-card p-6 rounded-[20px] border border-brand-dark/5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-4 mb-3">
                  <div className="p-3 bg-[#F8F6F2] rounded-full"><Heart className="w-5 h-5 text-brand-dark" strokeWidth={1.5} /></div>
                  <div className="text-[32px] leading-none font-medium text-brand-dark">{data.total_items - data.worn_items}</div>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-[13px] font-semibold text-brand-dark">Never Worn</p>
                  <p className="text-[11px] text-brand-dark/50 font-medium mt-1">Time to style them!</p>
                </div>
              </div>

              {/* Utilization Circular Progress */}
              <div className="bg-brand-card p-6 rounded-[20px] border border-brand-dark/5 shadow-sm flex items-center justify-between">
                <div className="relative w-20 h-20 flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#EAE8E3]"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#2C3625]"
                      strokeWidth="3.5"
                      strokeDasharray={`${data.wardrobe_utilization}, 100`}
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold text-brand-dark">{data.wardrobe_utilization}%</span>
                  </div>
                </div>
                <div className="pl-4">
                  <p className="text-[13px] font-semibold text-brand-dark">Wardrobe<br/>Utilization</p>
                  <p className="text-[11px] text-brand-dark/50 font-medium mt-1 leading-snug">You&apos;ve worn {data.worn_items} of<br/>{data.total_items} items</p>
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category Split */}
              <div className="bg-brand-card p-8 rounded-[24px] border border-brand-dark/5 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-serif text-xl text-brand-dark">Items by Category</h3>
                  <button className="text-[11px] font-bold tracking-wider uppercase text-brand-dark/60 hover:text-brand-dark flex items-center gap-1 transition-colors">
                    View All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center justify-between h-[200px]">
                  {data.category_distribution.length > 0 ? (
                    <>
                      <div className="w-1/2 h-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={data.category_distribution}
                              dataKey="count"
                              nameKey="category"
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={2}
                              stroke="none"
                            >
                              {data.category_distribution.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                            <RechartsTooltip 
                              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                              itemStyle={{ color: '#1A201C', fontSize: '13px', fontWeight: 500 }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                          <span className="text-2xl font-bold text-brand-dark">{data.total_items}</span>
                          <span className="text-[10px] uppercase tracking-wider text-brand-dark/50 font-semibold">Items</span>
                        </div>
                      </div>
                      <div className="w-1/2 pl-6 space-y-3">
                        {data.category_distribution.slice(0, 6).map((item: any, i: number) => (
                          <div key={item.category} className="flex items-center justify-between text-[13px]">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}></div>
                              <span className="text-brand-dark capitalize font-medium">{item.category}</span>
                            </div>
                            <span className="text-brand-dark/60 font-medium">
                              {item.count} <span className="text-[10px]">({Math.round((item.count/data.total_items)*100)}%)</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-center w-full text-brand-dark/40">No category data.</p>
                  )}
                </div>
              </div>

              {/* Color Palette */}
              <div className="bg-brand-card p-8 rounded-[24px] border border-brand-dark/5 shadow-sm flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-serif text-xl text-brand-dark">Color Palette</h3>
                  <button className="text-[11px] font-bold tracking-wider uppercase text-brand-dark/60 hover:text-brand-dark flex items-center gap-1 transition-colors">
                    View All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex-1 h-[200px]">
                  {data.color_distribution.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.color_distribution.slice(0, 6)} margin={{ top: 20, right: 0, left: 0, bottom: 0 }} barCategoryGap="25%">
                        <XAxis 
                          dataKey="color" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 11, fill: '#1A201C', opacity: 0.7, fontWeight: 500 }} 
                          tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
                          dy={10}
                        />
                        <RechartsTooltip 
                          cursor={{ fill: '#F8F6F2', opacity: 0.5 }}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                        />
                        <Bar 
                          dataKey="count" 
                          radius={[4, 4, 0, 0]} 
                          label={{ position: 'top', fill: '#1A201C', fontSize: 13, fontWeight: 600, dy: -10 }}
                        >
                          {data.color_distribution.slice(0, 6).map((entry: any, index: number) => {
                            // Map generic color names to our brand colors for the mockup, or use a default
                            const colorMap: Record<string, string> = {
                              'black': '#2C3625', // Using brand dark for black
                              'blue': '#465362',
                              'white': '#EAE8E3',
                              'beige': '#D4C5B9',
                              'brown': '#856A5D',
                              'green': '#526A5A',
                            };
                            return <Cell key={`cell-${index}`} fill={colorMap[entry.color.toLowerCase()] || '#A39171'} />;
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-brand-dark/40 mt-10">No color data.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Most Worn */}
            <div className="space-y-5">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <h2 className="font-serif text-[26px] text-brand-dark">Most Worn</h2>
                  <p className="text-[13px] text-brand-dark/60 mt-1">Your style staples.</p>
                </div>
                <button className="text-[11px] font-bold tracking-wider uppercase text-brand-dark/60 hover:text-brand-dark flex items-center gap-1 transition-colors">
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              
              {data.most_worn && data.most_worn.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
                  {data.most_worn.slice(0, 5).map((item: any) => (
                    <div key={item.id} className="group flex flex-col">
                      <div className="relative aspect-[4/5] bg-[#EAEAE8] rounded-[16px] overflow-hidden mb-3 border border-brand-dark/5">
                        {item.image_url ? (
                          <Image src={item.image_url} alt="Item" fill className="object-contain p-4 mix-blend-multiply" unoptimized />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-brand-dark/30 text-xs font-medium">No Image</div>
                        )}
                        <div className="absolute bottom-3 left-3">
                          <div className="bg-[#2C3625] text-brand-base text-[10px] font-medium px-3 py-1.5 rounded-full shadow-sm">
                            {item.wear_count} wears
                          </div>
                        </div>
                      </div>
                      <div className="px-1 space-y-1">
                        <p className="text-[13px] font-semibold text-brand-dark capitalize truncate">{item.subtype || item.category}</p>
                        <p className="text-[11px] text-brand-dark/60 font-medium capitalize">{item.category} • {item.formality || 'Casual'}</p>
                        {item.last_worn && (
                          <p className="text-[10px] text-brand-dark/40 font-medium pt-1">
                            Last worn: {new Date(item.last_worn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-brand-card rounded-[24px] p-10 text-center text-brand-dark/50 border border-brand-dark/5 text-sm">
                  Start marking clothes as worn to build your wardrobe history.
                </div>
              )}
            </div>

            {/* Never Worn */}
            <div className="space-y-5">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <h2 className="font-serif text-[26px] text-brand-dark">Never Worn</h2>
                  <p className="text-[13px] text-brand-dark/60 mt-1">Consider styling these items or rotating them into your next outfit.</p>
                </div>
                <button className="text-[11px] font-bold tracking-wider uppercase text-brand-dark/60 hover:text-brand-dark flex items-center gap-1 transition-colors">
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              
              {data.never_worn && data.never_worn.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5">
                  {data.never_worn.slice(0, 5).map((item: any) => (
                    <div key={item.id} className="group flex flex-col">
                      <div className="relative aspect-[4/5] bg-[#EAEAE8] rounded-[16px] overflow-hidden mb-3 border border-brand-dark/5">
                        {item.image_url ? (
                          <Image src={item.image_url} alt="Item" fill className="object-contain p-4 mix-blend-multiply" unoptimized />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-brand-dark/30 text-xs font-medium">No Image</div>
                        )}
                        <div className="absolute bottom-3 left-3">
                          <div className="bg-brand-card text-brand-dark text-[10px] font-semibold px-3 py-1.5 rounded-full shadow-sm">
                            Never worn
                          </div>
                        </div>
                      </div>
                      <div className="px-1 mb-3 space-y-1">
                        <p className="text-[13px] font-semibold text-brand-dark capitalize truncate">{item.subtype || item.category}</p>
                        <p className="text-[11px] text-brand-dark/60 font-medium capitalize">{item.category} • {item.formality || 'Casual'}</p>
                      </div>
                      <div className="space-y-2 mt-auto">
                        <Link href={`/studio?include=${item.id}`} className="flex items-center justify-center w-full py-2 bg-[#2C3625] text-brand-base text-[11px] font-semibold rounded-full hover:bg-[#2C3625]/90 transition-colors shadow-sm">
                          Style This
                        </Link>
                        <button 
                          onClick={() => handleMarkAsWorn(item.id)}
                          disabled={markingId === item.id}
                          className="flex items-center justify-center w-full py-2 bg-transparent border border-brand-dark/20 text-brand-dark text-[11px] font-semibold rounded-full hover:bg-brand-dark/5 transition-colors disabled:opacity-50"
                        >
                          {markingId === item.id ? <Loader2 className="w-3 h-3 mx-auto animate-spin" /> : 'Mark as Worn'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#EAE8E3] rounded-[24px] p-8 text-center text-brand-dark font-medium flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 bg-brand-card rounded-full flex items-center justify-center shadow-sm">
                    <Sparkles className="w-5 h-5 text-brand-dark" />
                  </div>
                  <p className="text-sm">Nice — everything in your wardrobe has been worn at least once.</p>
                </div>
              )}
            </div>

            {/* Bottom Row: Wear Activity & Style Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
              {/* Wear Activity */}
              <div className="bg-brand-card p-8 rounded-[24px] border border-brand-dark/5 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-serif text-xl text-brand-dark">Wear Activity</h3>
                    <p className="text-[13px] text-brand-dark/60 mt-1">How often you wear your clothes.</p>
                  </div>
                  <button className="text-[11px] font-bold tracking-wider uppercase text-brand-dark/60 hover:text-brand-dark flex items-center gap-1 transition-colors mt-2">
                    View All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="h-[200px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={MOCK_WEAR_ACTIVITY} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAE8E3" />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fill: '#1A201C', opacity: 0.6 }} 
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fill: '#1A201C', opacity: 0.6 }}
                      />
                      <RechartsTooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                        itemStyle={{ color: '#1A201C', fontSize: '13px', fontWeight: 600 }}
                        labelStyle={{ color: '#1A201C', fontSize: '11px', opacity: 0.7 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="wears" 
                        stroke="#A39171" 
                        strokeWidth={2.5} 
                        dot={{ r: 3, fill: '#2C3625', strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: '#2C3625' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Style Insights */}
              <div className="bg-[#EAE8E3] p-8 rounded-[24px] border border-brand-dark/5 flex flex-col relative overflow-hidden">
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-6 h-6 text-brand-dark" />
                    <div>
                      <h3 className="font-serif text-xl text-brand-dark">Style Insights</h3>
                      <p className="text-[12px] text-brand-dark/70 mt-1">Based on your wardrobe activity</p>
                    </div>
                  </div>
                  <button className="text-[11px] font-bold tracking-wider uppercase text-brand-dark/60 hover:text-brand-dark flex items-center gap-1 transition-colors mt-2">
                    View All <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                
                <div className="space-y-5 relative z-10">
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-brand-card rounded-full flex-shrink-0 shadow-sm">
                      <Shirt className="w-4 h-4 text-brand-dark" strokeWidth={2} />
                    </div>
                    <p className="text-[13px] font-medium text-brand-dark leading-relaxed pt-1">
                      You wear tops the most, especially neutral colors.
                    </p>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-brand-card rounded-full flex-shrink-0 shadow-sm">
                      <Activity className="w-4 h-4 text-brand-dark" strokeWidth={2} />
                    </div>
                    <p className="text-[13px] font-medium text-brand-dark leading-relaxed pt-1">
                      Your wardrobe is {data.wardrobe_utilization}% utilized. Keep going!
                    </p>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-brand-card rounded-full flex-shrink-0 shadow-sm">
                      <Heart className="w-4 h-4 text-brand-dark" strokeWidth={2} />
                    </div>
                    <p className="text-[13px] font-medium text-brand-dark leading-relaxed pt-1">
                      You have {data.total_items - data.worn_items} items that haven't been worn yet.
                    </p>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-brand-card rounded-full flex-shrink-0 shadow-sm">
                      <Sparkles className="w-4 h-4 text-brand-dark" strokeWidth={2} />
                    </div>
                    <p className="text-[13px] font-medium text-brand-dark leading-relaxed pt-1">
                      Try styling your green shirt or floral dress for a fresh look.
                    </p>
                  </div>
                </div>
                
                {/* Decorative background element */}
                <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-[#D4C5B9] rounded-full blur-[60px] opacity-40 pointer-events-none"></div>
              </div>
            </div>

         </div>
      </main>
    </div>
  );
}
