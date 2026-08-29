'use client';

import { useState, useEffect, useRef } from 'react';
import { Upload, X, Edit2, Loader2, Trash2, Check, AlertCircle, Plus } from 'lucide-react';
import api from '@/lib/api';
import { ClothingItem } from '@/types/clothing';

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
        const errMsg = error.response?.data?.error || 'Failed to upload/tag item.';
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

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Wardrobe</h1>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            <Upload size={20} />
            Add Item
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="animate-spin text-indigo-600" size={48} />
          </div>
        ) : clothes.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p>Your wardrobe is empty.</p>
            <p>Upload an item to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {clothes.map((item) => (
              <div key={item.id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 flex flex-col">
                <div className="h-48 bg-gray-100 relative group">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.category} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                  )}
                  <div className="absolute inset-0 bg-black/30 md:bg-black/40 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 sm:gap-4">
                    <button
                      onClick={() => {
                        setSelectedItem(item);
                        setIsEditModalOpen(true);
                      }}
                      className="w-10 h-10 flex items-center justify-center bg-white text-gray-900 rounded-full hover:bg-gray-100 transition shadow-sm cursor-pointer"
                      title="Edit Tags"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="w-10 h-10 flex items-center justify-center bg-white text-red-600 rounded-full hover:bg-red-50 transition shadow-sm cursor-pointer"
                      title="Delete Item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-md uppercase tracking-wide">
                      {item.category}
                    </span>
                    {item.subtype && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                        {item.subtype}
                      </span>
                    )}
                    {item.primary_color && (
                      <span className="px-2 py-1 flex items-center gap-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                        <div className="w-2 h-2 rounded-full border border-gray-300" style={{ backgroundColor: item.primary_color }} />
                        {item.primary_color}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-auto pt-2 border-t border-gray-50">
                    {[item.pattern, item.fit, item.length, item.formality].map((tag, i) => 
                      tag && tag !== 'unknown' ? (
                        <span key={i} className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">
                          {tag}
                        </span>
                      ) : null
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Modal */}
        {isUploadModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className={`bg-white rounded-3xl shadow-xl w-[95%] sm:w-full ${uploadQueue.length > 0 ? 'max-w-2xl' : 'max-w-md md:max-w-lg'} p-5 sm:p-6 relative transition-all duration-300 border border-gray-100`}>
              <button 
                onClick={handleCloseUploadModal} 
                disabled={isProcessingQueue}
                className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-xl font-bold text-gray-900 mb-2">Add Closet Items</h2>
              <p className="text-xs text-gray-500 mb-6">
                {uploadQueue.length > 0 
                  ? `${uploadQueue.length} item${uploadQueue.length > 1 ? 's' : ''} in queue` 
                  : 'Select one or multiple images of your clothes to tag them with AI.'}
              </p>
              
              {uploadQueue.length === 0 ? (
                /* Drag & Drop Zone when empty */
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-12 flex flex-col items-center justify-center relative hover:bg-gray-50/50 hover:border-purple-300 transition duration-200 group">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition duration-200">
                    <Upload size={24} />
                  </div>
                  <p className="text-sm font-semibold text-gray-700 mb-1">Click to select files</p>
                  <p className="text-xs text-gray-400">JPEG, PNG, WEBP (Max 5MB per file)</p>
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
                /* Queue List Grid */
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[350px] overflow-y-auto pr-1">
                    {uploadQueue.map((item) => (
                      <div 
                        key={item.id} 
                        className="bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden relative group aspect-square flex flex-col shadow-sm"
                      >
                        <img 
                          src={item.previewUrl} 
                          alt="preview" 
                          className="w-full h-full object-cover" 
                        />
                        
                        {/* Overlay based on status */}
                        {item.status === 'pending' && (
                          <button
                            onClick={() => removeQueueItem(item.id)}
                            className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80 transition opacity-0 group-hover:opacity-100 cursor-pointer"
                            title="Remove file"
                          >
                            <X size={14} />
                          </button>
                        )}

                        {/* Status Overlays */}
                        {(item.status === 'uploading' || item.status === 'analyzing') && (
                          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center p-3 text-center text-white">
                            <Loader2 className="animate-spin text-purple-400 mb-2" size={24} />
                            <span className="text-[10px] font-medium tracking-wide">
                              {item.status === 'uploading' ? 'Uploading...' : 'AI Analyzing...'}
                            </span>
                          </div>
                        )}

                        {item.status === 'completed' && (
                          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white animate-fade-in">
                            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shadow-lg animate-scale-in">
                              <Check size={18} className="text-white" />
                            </div>
                            <span className="text-[10px] font-semibold mt-1 bg-green-500/80 px-1.5 py-0.5 rounded">Success</span>
                          </div>
                        )}

                        {item.status === 'failed' && (
                          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center p-2 text-center text-white animate-fade-in group">
                            <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center shadow-lg mb-1 animate-scale-in">
                              <AlertCircle size={18} className="text-white" />
                            </div>
                            <span className="text-[10px] font-semibold bg-red-500/80 px-1.5 py-0.5 rounded">Failed</span>
                            
                            {/* Hover error detailed tooltip */}
                            <div className="absolute bottom-0 left-0 right-0 bg-red-900/95 text-[9px] p-1.5 max-h-[50%] overflow-y-auto leading-normal scale-0 group-hover:scale-100 transition-transform origin-bottom duration-150">
                              {item.error || 'Upload failed'}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {/* Add More card inside grid */}
                    {!isProcessingQueue && (
                      <div className="border-2 border-dashed border-gray-200 rounded-2xl hover:border-purple-300 hover:bg-gray-50/50 transition duration-200 flex flex-col items-center justify-center aspect-square relative cursor-pointer group">
                        <Plus className="text-gray-400 group-hover:text-purple-600 transition" size={24} />
                        <span className="text-xs text-gray-500 font-medium mt-1">Add More</span>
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

                  {/* Actions footer */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100">
                    <button
                      onClick={clearQueue}
                      disabled={isProcessingQueue}
                      className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-base sm:text-sm font-semibold text-gray-500 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-red-50 sm:hover:bg-transparent rounded-xl transition cursor-pointer"
                    >
                      Clear Queue
                    </button>
                    
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={handleCloseUploadModal}
                        disabled={isProcessingQueue}
                        className="px-4 py-2.5 sm:py-2 text-base sm:text-sm font-semibold text-gray-600 hover:bg-gray-50 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      
                      <button
                        onClick={processQueue}
                        disabled={isProcessingQueue || !uploadQueue.some(i => i.status === 'pending' || i.status === 'failed')}
                        className="w-full sm:w-auto px-5 py-3 sm:py-2.5 bg-black hover:bg-gray-800 disabled:bg-gray-100 text-white disabled:text-gray-400 rounded-xl text-base sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-gray-200 disabled:shadow-none"
                      >
                        {isProcessingQueue ? (
                          <>
                            <Loader2 className="animate-spin" size={16} />
                            Uploading...
                          </>
                        ) : (
                          `Upload ${uploadQueue.filter(i => i.status === 'pending' || i.status === 'failed').length} Item${uploadQueue.filter(i => i.status === 'pending' || i.status === 'failed').length !== 1 ? 's' : ''}`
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
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto">
              <button onClick={() => setIsEditModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
              <h2 className="text-xl font-semibold mb-6">Edit AI Tags</h2>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select name="category" defaultValue={selectedItem.category} className="w-full border border-gray-300 rounded-md p-2 text-gray-900">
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subtype</label>
                  <input type="text" name="subtype" defaultValue={selectedItem.subtype || ''} className="w-full border border-gray-300 rounded-md p-2 text-gray-900" placeholder="e.g. t-shirt, jeans" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
                  <input type="text" name="primary_color" defaultValue={selectedItem.primary_color || ''} className="w-full border border-gray-300 rounded-md p-2 text-gray-900" placeholder="e.g. Red, #FF0000" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pattern</label>
                  <select name="pattern" defaultValue={selectedItem.pattern || 'unknown'} className="w-full border border-gray-300 rounded-md p-2 text-gray-900">
                    <option value="solid">Solid</option>
                    <option value="striped">Striped</option>
                    <option value="plaid">Plaid</option>
                    <option value="floral">Floral</option>
                    <option value="graphic">Graphic</option>
                    <option value="polka dot">Polka Dot</option>
                    <option value="animal print">Animal Print</option>
                    <option value="abstract">Abstract</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fit</label>
                  <select name="fit" defaultValue={selectedItem.fit || 'unknown'} className="w-full border border-gray-300 rounded-md p-2 text-gray-900">
                    <option value="tight">Tight</option>
                    <option value="regular">Regular</option>
                    <option value="loose">Loose</option>
                    <option value="oversized">Oversized</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Length</label>
                  <select name="length" defaultValue={selectedItem.length || 'unknown'} className="w-full border border-gray-300 rounded-md p-2 text-gray-900">
                    <option value="cropped">Cropped</option>
                    <option value="short">Short</option>
                    <option value="regular">Regular</option>
                    <option value="long">Long</option>
                    <option value="maxi">Maxi</option>
                    <option value="midi">Midi</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Formality</label>
                  <select name="formality" defaultValue={selectedItem.formality || 'unknown'} className="w-full border border-gray-300 rounded-md p-2 text-gray-900">
                    <option value="casual">Casual</option>
                    <option value="smart-casual">Smart-Casual</option>
                    <option value="business">Business</option>
                    <option value="formal">Formal</option>
                    <option value="activewear">Activewear</option>
                    <option value="lounge">Lounge</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
