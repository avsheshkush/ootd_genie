'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Upload, X, Edit2, Loader2, Trash2, Check, AlertCircle, Plus, CheckCircle2,
  Shirt, LayoutGrid, Heart, BarChart2, Settings as SettingsIcon,
  Search, ChevronDown, List, MoreVertical, LayoutTemplate, Activity,
  ArrowRight, Sparkles
} from 'lucide-react';
import api, { logWear } from '@/lib/api';
import { ClothingItem } from '@/types/clothing';
import Sidebar from '@/components/Sidebar';

interface UploadQueueItem {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'uploading' | 'analyzing' | 'completed' | 'failed';
  error?: string;
}

export default function WardrobePage() {
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(null);
  const [markingId, setMarkingId] = useState<string | null>(null);

  // Filters & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All Items');
  const [colorFilter, setColorFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Queue states
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchClothes();
    
    // Revoke object URLs on unmount
    return () => {
      uploadQueue.forEach(item => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const fetchClothes = async () => {
    try {
      const { data } = await api.get('/clothes');
      setClothes(data);
    } catch (error) {
      console.error('Failed to fetch clothes:', error);
    } finally {
      setLoading(false);
    }
  };

  const revokeQueueUrls = (queue: UploadQueueItem[]) => {
    queue.forEach(item => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
  };

  const handleCloseUploadModal = () => {
    if (isProcessingQueue) return;
    revokeQueueUrls(uploadQueue);
    setUploadQueue([]);
    setIsUploadModalOpen(false);
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const newItems: UploadQueueItem[] = selectedFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'pending'
    }));

    setUploadQueue(prev => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeQueueItem = (id: string) => {
    setUploadQueue(prev => {
      const item = prev.find(i => i.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(i => i.id !== id);
    });
  };

  const clearQueue = () => {
    if (isProcessingQueue) return;
    revokeQueueUrls(uploadQueue);
    setUploadQueue([]);
  };

  const processQueue = async () => {
    if (isProcessingQueue) return;
    setIsProcessingQueue(true);

    const itemsToUpload = uploadQueue.filter(
      item => item.status === 'pending' || item.status === 'failed'
    );

    for (const item of itemsToUpload) {
      // 1. Set status to uploading
      setUploadQueue(prev =>
        prev.map(i => (i.id === item.id ? { ...i, status: 'uploading' } : i))
      );

      const formData = new FormData();
      formData.append('image', item.file);

      try {
        // 2. Set to analyzing (when the API is analyzing with Vision AI)
        setUploadQueue(prev =>
          prev.map(i => (i.id === item.id ? { ...i, status: 'analyzing' } : i))
        );

        await api.post('/clothes/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        // 3. Mark completed
        setUploadQueue(prev =>
          prev.map(i => (i.id === item.id ? { ...i, status: 'completed' } : i))
        );
      } catch (error: any) {
        console.error('Upload failed for item:', item.file.name, error);
        
        let errMsg = 'Failed to upload/tag item.';
        const apiError = error.response?.data?.error;
        if (apiError) {
          if (typeof apiError === 'string') {
            errMsg = apiError;
          } else if (typeof apiError === 'object' && apiError.message) {
            errMsg = apiError.message;
          }
        }

        setUploadQueue(prev =>
          prev.map(i =>
            i.id === item.id ? { ...i, status: 'failed', error: errMsg } : i
          )
        );
      }
    }

    // Refresh closet
    await fetchClothes();
    setIsProcessingQueue(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await api.delete(`/clothes/${id}`);
      setClothes((prev) => prev.filter((item) => item.id !== id));
      setIsEditModalOpen(false);
    } catch (error) {
      console.error('Failed to delete:', error);
      alert('Failed to delete item.');
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedItem) return;
    
    const formData = new FormData(e.currentTarget);
    const updates = {
      category: formData.get('category'),
      subtype: formData.get('subtype'),
      primary_color: formData.get('primary_color'),
      pattern: formData.get('pattern'),
      fit: formData.get('fit'),
      length: formData.get('length'),
      formality: formData.get('formality'),
    };

    try {
      const { data } = await api.patch(`/clothes/${selectedItem.id}`, updates);
      setClothes((prev) => prev.map((item) => (item.id === selectedItem.id ? { ...item, ...data.cloth } : item)));
      setIsEditModalOpen(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Update failed:', error);
      alert('Failed to update tags.');
    }
  };

  const filteredClothes = clothes.filter(item => {
    if (searchQuery) {
      const searchStr = `${item.category} ${item.subtype || ''} ${item.primary_color || ''} ${item.pattern || ''}`.toLowerCase();
      if (!searchStr.includes(searchQuery.toLowerCase())) return false;
    }
    
    if (activeTab !== 'All Items') {
      const tabCategoryMap: Record<string, string> = {
        'Tops': 'top',
        'Bottoms': 'bottom',
        'Outerwear': 'outerwear',
        'Dresses': 'dress',
        'Shoes': 'shoes',
        'Accessories': 'accessories'
      };
      if (item.category !== tabCategoryMap[activeTab]) return false;
    }

    if (colorFilter && item.primary_color?.toLowerCase() !== colorFilter.toLowerCase()) return false;
    
    return true;
  }).sort((a, b) => {
    if (sortBy === 'oldest') {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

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
                  MY WARDROBE
                </div>
                <h1 className="text-4xl md:text-[56px] font-serif text-brand-dark mb-4 leading-none">
                  Your Closet, Smarter.
                </h1>
                <p className="text-brand-dark/70 text-[15px] max-w-xl leading-relaxed">
                  All your clothes in one place. Add, organize and let AI help you style them.
                </p>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="flex items-center justify-center gap-2 bg-brand-dark text-brand-base px-6 py-3.5 rounded-full hover:bg-brand-dark/90 transition-colors shadow-sm font-medium text-sm flex-shrink-0"
              >
                <Plus size={16} />
                Add Clothes
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-brand-card p-6 rounded-2xl border border-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex items-center justify-center gap-5">
                <Shirt className="w-6 h-6 text-brand-dark" strokeWidth={1.5} />
                <div className="text-left">
                  <div className="text-[28px] leading-none font-medium text-brand-dark mb-1">{clothes.length}</div>
                  <div className="text-[11px] text-brand-dark/60 font-medium tracking-wide">Total Items</div>
                </div>
              </div>
              <div className="bg-brand-card p-6 rounded-2xl border border-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex items-center justify-center gap-5">
                <LayoutGrid className="w-6 h-6 text-brand-dark" strokeWidth={1.5} />
                <div className="text-left">
                  <div className="text-[28px] leading-none font-medium text-brand-dark mb-1">{new Set(clothes.map(c => c.category)).size}</div>
                  <div className="text-[11px] text-brand-dark/60 font-medium tracking-wide">Categories</div>
                </div>
              </div>
              <div className="bg-brand-card p-6 rounded-2xl border border-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex items-center justify-center gap-5">
                <Heart className="w-6 h-6 text-brand-dark" strokeWidth={1.5} />
                <div className="text-left">
                  <div className="text-[28px] leading-none font-medium text-brand-dark mb-1">
                    {/* @ts-ignore */}
                    {clothes.filter(c => c.is_favorite).length}
                  </div>
                  <div className="text-[11px] text-brand-dark/60 font-medium tracking-wide">Favorites</div>
                </div>
              </div>
              <div className="bg-brand-card p-6 rounded-2xl border border-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex items-center justify-center gap-5">
                <Activity className="w-6 h-6 text-brand-dark" strokeWidth={1.5} />
                <div className="text-left">
                  <div className="text-[28px] leading-none font-medium text-brand-dark mb-1">
                    {clothes.length ? Math.round((clothes.filter(c => c.wear_count && c.wear_count > 0).length / clothes.length) * 100) : 0}%
                  </div>
                  <div className="text-[11px] text-brand-dark/60 font-medium tracking-wide">Wardrobe Used</div>
                </div>
              </div>
            </div>

            {/* Tabs Row */}
            <div className="flex overflow-x-auto hide-scrollbar gap-8 border-b border-brand-dark/10">
              {['All Items', 'Tops', 'Bottoms', 'Outerwear', 'Dresses', 'Shoes', 'Accessories'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 text-[13px] font-medium whitespace-nowrap transition-colors relative ${
                    activeTab === tab 
                      ? 'text-brand-dark' 
                      : 'text-brand-dark/60 hover:text-brand-dark'
                  }`}
                >
                  {tab}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-dark"></span>
                  )}
                </button>
              ))}
            </div>

            {/* Filter Row */}
            <div className="flex flex-col md:flex-row justify-between gap-4 pt-2">
              <div className="relative flex-1 max-w-[320px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-brand-dark/40" />
                <input 
                  type="text" 
                  placeholder="Search your clothes..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-brand-card border border-brand-dark/5 rounded-xl py-3 pl-11 pr-4 text-[13px] text-brand-dark placeholder:text-brand-dark/40 focus:outline-none focus:ring-1 focus:ring-brand-dark/20 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-shadow"
                />
              </div>
              
              <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar">
                <div className="relative">
                  <select
                    value={colorFilter}
                    onChange={(e) => setColorFilter(e.target.value)}
                    className="appearance-none flex items-center gap-2 px-4 py-3 bg-brand-card border border-brand-dark/5 rounded-xl text-[13px] font-medium text-brand-dark hover:bg-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-colors pr-10 cursor-pointer"
                  >
                    <option value="">Any Color</option>
                    <option value="black">Black</option>
                    <option value="white">White</option>
                    <option value="blue">Blue</option>
                    <option value="red">Red</option>
                    <option value="green">Green</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-brand-dark/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none flex items-center gap-2 px-4 py-3 bg-brand-card border border-brand-dark/5 rounded-xl text-[13px] font-medium text-brand-dark hover:bg-brand-dark/5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-colors pr-10 cursor-pointer"
                  >
                    <option value="newest">Sort by: Newest</option>
                    <option value="oldest">Sort by: Oldest</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-brand-dark/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <div className="flex bg-brand-card border border-brand-dark/5 rounded-xl p-1 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                  <button className="p-2 bg-brand-dark text-brand-base rounded-[8px]"><LayoutGrid className="w-4 h-4" /></button>
                  <button className="p-2 text-brand-dark/40 hover:text-brand-dark"><List className="w-4 h-4" /></button>
                </div>
              </div>
            </div>

            {/* Grid */}
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-brand-dark w-8 h-8" />
              </div>
            ) : filteredClothes.length === 0 ? (
              <div className="text-center py-24 bg-brand-card rounded-[24px] border border-brand-dark/5">
                <div className="w-16 h-16 bg-brand-base rounded-full flex items-center justify-center mx-auto mb-5 border border-brand-dark/5">
                  <Shirt className="w-6 h-6 text-brand-dark/40" />
                </div>
                <h3 className="text-xl font-serif text-brand-dark mb-2">No matching clothes</h3>
                <p className="text-brand-dark/60 text-sm mb-8">Try adjusting your filters or search query.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveTab('All Items');
                    setColorFilter('');
                    setSortBy('newest');
                  }}
                  className="inline-flex items-center gap-2 bg-brand-dark text-brand-base px-8 py-3.5 rounded-full hover:bg-brand-dark/90 transition-colors text-sm font-medium shadow-sm"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
                {filteredClothes.map((item) => {
                  const itemTitle = `${item.primary_color || ''} ${item.subtype || item.category}`.trim() || 'Clothing item';
                  return (
                    <div key={item.id} className="group flex flex-col">
                      <div className="relative aspect-[4/5] bg-[#EAEAE8] rounded-[16px] overflow-hidden mb-4 transition-all duration-300 group-hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] cursor-pointer">
                        {item.image_url ? (
                          <Image 
                            src={item.image_url} 
                            alt={itemTitle} 
                            fill 
                            className="object-contain p-6 mix-blend-multiply transition-transform duration-500 group-hover:scale-105" 
                            unoptimized 
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-brand-dark/40 text-xs font-medium">No Image</div>
                        )}
                        
                        {/* Hover Actions */}
                        <div className="absolute top-4 left-4">
                          <button className="w-8 h-8 flex items-center justify-center bg-transparent text-brand-dark rounded-full hover:bg-brand-card hover:shadow-sm transition-all">
                            <Heart className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setSelectedItem(item); setIsEditModalOpen(true); }}
                            className="w-8 h-8 flex items-center justify-center bg-transparent text-brand-dark rounded-full hover:bg-brand-card hover:shadow-sm transition-all"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="space-y-2 px-1">
                        <h3 className="font-semibold text-[14px] text-brand-dark capitalize truncate">{itemTitle}</h3>
                        <p className="text-[12px] text-brand-dark/60 font-medium capitalize">
                          {item.category} • {item.formality || 'Casual'}
                        </p>
                        
                        <div className="flex items-center gap-1.5 pt-1">
                          {item.primary_color && (
                            <div className="w-[14px] h-[14px] rounded-full border border-black/10 shadow-inner" style={{ backgroundColor: item.primary_color.toLowerCase() }}></div>
                          )}
                          <div className="w-[14px] h-[14px] rounded-full border border-black/10 shadow-inner bg-[#2C2C2C]"></div>
                        </div>

                        <div className="pt-2.5 text-[11px] text-brand-dark/50 font-medium space-y-0.5">
                          <div><span className="text-brand-dark font-semibold">Worn {item.wear_count || 0} times</span></div>
                          {item.last_worn && <div>Last worn {new Date(item.last_worn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            {/* Pagination Mock */}
            {!loading && clothes.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between border-t border-brand-dark/5 pt-8 mt-12 gap-4">
                <div className="flex items-center gap-1">
                  <button className="w-9 h-9 flex items-center justify-center rounded-full text-brand-dark/40 hover:text-brand-dark hover:bg-brand-dark/5 transition-colors">
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </button>
                  <button className="w-9 h-9 flex items-center justify-center rounded-full bg-brand-dark text-brand-base font-medium text-[13px]">1</button>
                  <button className="w-9 h-9 flex items-center justify-center rounded-full text-brand-dark/60 hover:bg-brand-dark/5 font-medium text-[13px] transition-colors">2</button>
                  <button className="w-9 h-9 flex items-center justify-center rounded-full text-brand-dark/60 hover:bg-brand-dark/5 font-medium text-[13px] transition-colors">3</button>
                  <button className="w-9 h-9 flex items-center justify-center rounded-full text-brand-dark/60 hover:bg-brand-dark/5 font-medium text-[13px] transition-colors">4</button>
                  <button className="w-9 h-9 flex items-center justify-center rounded-full text-brand-dark/60 hover:bg-brand-dark/5 font-medium text-[13px] transition-colors">5</button>
                  <button className="w-9 h-9 flex items-center justify-center rounded-full text-brand-dark/40 hover:text-brand-dark hover:bg-brand-dark/5 transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-[13px] font-medium text-brand-dark/60">
                  Showing 1-{Math.min(12, filteredClothes.length)} of {filteredClothes.length} items
                </div>
              </div>
            )}

         </div>
      </main>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="upload-modal-title">
          <div className={`bg-brand-card rounded-[24px] shadow-xl w-[95%] sm:w-full ${uploadQueue.length > 0 ? 'max-w-2xl' : 'max-w-md'} p-6 relative transition-all duration-300`}>
            <button 
              onClick={handleCloseUploadModal} 
              disabled={isProcessingQueue}
              className="absolute top-5 right-5 text-brand-dark/50 hover:text-brand-dark p-2 rounded-full hover:bg-brand-dark/5 focus:outline-none transition-colors duration-200 cursor-pointer disabled:opacity-30"
            >
              <X size={20} />
            </button>
            
            <h2 id="upload-modal-title" className="text-xl font-serif text-brand-dark mb-2">Add Closet Items</h2>
            <p className="text-[13px] text-brand-dark/60 mb-6">
              {uploadQueue.length > 0 
                ? `${uploadQueue.length} item${uploadQueue.length > 1 ? 's' : ''} in queue` 
                : 'Select one or multiple images of your clothes to tag them with AI.'}
            </p>
            
            {uploadQueue.length === 0 ? (
              <div className="border border-dashed border-brand-dark/20 rounded-[20px] p-12 flex flex-col items-center justify-center relative hover:bg-brand-dark/5 hover:border-brand-dark/30 transition duration-200 group">
                <div className="w-12 h-12 bg-brand-base text-brand-dark rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition duration-200 shadow-sm border border-brand-dark/5">
                  <Upload size={20} />
                </div>
                <p className="text-sm font-semibold text-brand-dark mb-1">Click to select files</p>
                <p className="text-xs text-brand-dark/50">JPEG, PNG, WEBP (Max 5MB)</p>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept="image/jpeg, image/png, image/webp"
                  multiple
                  onChange={handleFileSelection}
                />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[350px] overflow-y-auto pr-1">
                  {uploadQueue.map((item) => (
                    <div 
                      key={item.id} 
                      className="bg-brand-base rounded-2xl overflow-hidden relative group aspect-square flex flex-col border border-brand-dark/5"
                    >
                      <img src={item.previewUrl} alt="preview" className="w-full h-full object-cover" />
                      
                      {item.status === 'pending' && (
                        <button
                          onClick={() => removeQueueItem(item.id)}
                          className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full transition-all duration-200 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer backdrop-blur"
                        >
                          <X size={14} />
                        </button>
                      )}

                      {(item.status === 'uploading' || item.status === 'analyzing') && (
                        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center p-3 text-center text-white backdrop-blur-sm">
                          <Loader2 className="animate-spin text-white mb-2" size={20} />
                          <span className="text-[10px] font-medium tracking-wide">
                            {item.status === 'uploading' ? 'Uploading...' : 'AI Analyzing...'}
                          </span>
                        </div>
                      )}

                      {item.status === 'completed' && (
                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white animate-fade-in backdrop-blur-sm">
                          <div className="w-8 h-8 rounded-full bg-[#5D6856] flex items-center justify-center shadow-lg">
                            <Check size={16} className="text-white" />
                          </div>
                        </div>
                      )}

                      {item.status === 'failed' && (
                        <div className="absolute inset-0 bg-red-900/60 flex flex-col items-center justify-center p-2 text-center text-white backdrop-blur-sm">
                          <AlertCircle size={20} className="mb-1" />
                          <span className="text-[10px] font-medium">{item.error || 'Failed'}</span>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {!isProcessingQueue && (
                    <div className="border border-dashed border-brand-dark/20 rounded-2xl hover:border-brand-dark/40 hover:bg-brand-dark/5 transition duration-200 flex flex-col items-center justify-center aspect-square relative cursor-pointer group">
                      <Plus className="text-brand-dark/50 group-hover:text-brand-dark transition" size={24} />
                      <span className="text-xs text-brand-dark/70 font-medium mt-2">Add More</span>
                      <input 
                        type="file" 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        accept="image/jpeg, image/png, image/webp"
                        multiple
                        onChange={handleFileSelection}
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-brand-dark/5">
                  <button
                    onClick={clearQueue}
                    disabled={isProcessingQueue}
                    className="text-[13px] font-semibold text-brand-dark/60 hover:text-red-600 disabled:opacity-30 transition-colors cursor-pointer"
                  >
                    Clear Queue
                  </button>
                  
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button
                      onClick={handleCloseUploadModal}
                      disabled={isProcessingQueue}
                      className="flex-1 sm:flex-none px-5 py-2.5 text-[13px] font-semibold text-brand-dark hover:bg-brand-dark/5 rounded-full disabled:opacity-30 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={processQueue}
                      disabled={isProcessingQueue || !uploadQueue.some(i => i.status === 'pending' || i.status === 'failed')}
                      className="flex-1 sm:flex-none px-6 py-2.5 bg-brand-dark hover:bg-brand-dark/90 disabled:bg-brand-dark/20 text-brand-base rounded-full text-[13px] font-semibold transition-colors flex items-center justify-center gap-2"
                    >
                      {isProcessingQueue ? (
                        <><Loader2 className="animate-spin" size={14} /> Uploading...</>
                      ) : (
                        `Upload ${uploadQueue.filter(i => i.status === 'pending' || i.status === 'failed').length} Items`
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Tags Modal */}
      {isEditModalOpen && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog">
          <div className="bg-brand-card rounded-[24px] shadow-xl w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsEditModalOpen(false)} 
              className="absolute top-5 right-5 text-brand-dark/50 hover:text-brand-dark p-2 rounded-full hover:bg-brand-dark/5 transition-colors"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-serif text-brand-dark mb-6">Edit AI Tags</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              
              <div>
                <label className="block text-[13px] font-semibold text-brand-dark mb-1.5">Category</label>
                <select 
                  name="category" 
                  defaultValue={selectedItem.category} 
                  className="w-full border border-brand-dark/10 rounded-xl p-3 text-[14px] text-brand-dark bg-brand-card focus:outline-none focus:ring-1 focus:ring-brand-dark/30"
                >
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="dress">Dress</option>
                  <option value="outerwear">Outerwear</option>
                  <option value="shoes">Shoes</option>
                  <option value="accessories">Accessories</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-brand-dark mb-1.5">Subtype</label>
                <input 
                  type="text" 
                  name="subtype" 
                  defaultValue={selectedItem.subtype || ''} 
                  className="w-full border border-brand-dark/10 rounded-xl p-3 text-[14px] text-brand-dark bg-brand-card focus:outline-none focus:ring-1 focus:ring-brand-dark/30" 
                  placeholder="e.g. t-shirt, jeans" 
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-brand-dark mb-1.5">Primary Color</label>
                <input 
                  type="text" 
                  name="primary_color" 
                  defaultValue={selectedItem.primary_color || ''} 
                  className="w-full border border-brand-dark/10 rounded-xl p-3 text-[14px] text-brand-dark bg-brand-card focus:outline-none focus:ring-1 focus:ring-brand-dark/30" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-brand-dark mb-1.5">Pattern</label>
                  <select 
                    name="pattern" 
                    defaultValue={selectedItem.pattern || 'unknown'} 
                    className="w-full border border-brand-dark/10 rounded-xl p-3 text-[14px] text-brand-dark bg-brand-card focus:outline-none focus:ring-1 focus:ring-brand-dark/30"
                  >
                    <option value="solid">Solid</option>
                    <option value="striped">Striped</option>
                    <option value="floral">Floral</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-brand-dark mb-1.5">Formality</label>
                  <select 
                    name="formality" 
                    defaultValue={selectedItem.formality || 'unknown'} 
                    className="w-full border border-brand-dark/10 rounded-xl p-3 text-[14px] text-brand-dark bg-brand-card focus:outline-none focus:ring-1 focus:ring-brand-dark/30"
                  >
                    <option value="casual">Casual</option>
                    <option value="formal">Formal</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-brand-dark/5 mt-6">
                <button 
                  type="button" 
                  onClick={() => handleDelete(selectedItem.id)}
                  className="px-4 py-2 text-[13px] font-semibold text-red-600 hover:bg-red-50 rounded-full transition-colors"
                >
                  Delete Item
                </button>
                <div className="flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => setIsEditModalOpen(false)} 
                    className="px-5 py-2.5 text-[13px] font-semibold text-brand-dark hover:bg-brand-dark/5 rounded-full transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-6 py-2.5 bg-brand-dark text-brand-base rounded-full hover:bg-brand-dark/90 text-[13px] font-semibold transition-all shadow-sm"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
