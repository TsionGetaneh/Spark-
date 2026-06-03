'use client';

import { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Plus, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import PhotoGrid from '@/components/ui/PhotoGrid';
import BottomNav from '@/components/layout/BottomNav';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

interface Photo {
  id: string;
  url: string;
  caption?: string;
  aiCaption?: string;
  takenAt: string;
  uploader: { id: string; name: string };
}

export default function PhotosPage() {
  const { couple } = useAuthStore();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const fetchPhotos = async () => {
    if (!couple?.id) return;
    try {
      const { data } = await api.get(`/api/photos/${couple.id}`);
      setPhotos(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchPhotos(); }, [couple?.id]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!couple?.id) return;
    setUploading(true);
    setShowUpload(false);
    try {
      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('photo', file);
        formData.append('coupleId', couple.id);
        await api.post('/api/photos', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      fetchPhotos();
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  }, [couple?.id]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 10,
  });

  return (
    <div className="page-container bg-dark">
      {/* Header */}
      <div className="flex items-center justify-between p-5 pt-12">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Photos 📸</h1>
          <p className="text-white/40 text-sm">{photos.length} memories</p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="w-10 h-10 rounded-2xl bg-spark-gradient flex items-center justify-center shadow-spark"
        >
          <Plus size={20} className="text-white" />
        </button>
      </div>

      {/* Upload area */}
      {showUpload && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-5 mb-4"
        >
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all ${
              isDragActive ? 'border-primary bg-primary/10' : 'border-white/20 hover:border-primary/50'
            }`}
          >
            <input {...getInputProps()} />
            <Upload size={24} className="text-white/40 mx-auto mb-2" />
            <p className="text-white/60 text-sm">
              {isDragActive ? 'Drop photos here!' : 'Tap or drag photos to upload'}
            </p>
            <p className="text-white/30 text-xs mt-1">AI will auto-caption your memories ✨</p>
          </div>
        </motion.div>
      )}

      {/* Loading state */}
      {uploading && (
        <div className="mx-5 mb-4 spark-card p-4 flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-white/70">Uploading and captioning your photos...</p>
        </div>
      )}

      {/* Grid */}
      <div className="px-5">
        {photos.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">📸</div>
            <h3 className="font-semibold text-lg mb-1">No photos yet</h3>
            <p className="text-white/40 text-sm mb-4">Start capturing your memories together</p>
            <button
              onClick={() => setShowUpload(true)}
              className="btn-spark flex items-center gap-2 mx-auto"
            >
              <Upload size={16} /> Upload First Photo
            </button>
          </div>
        ) : (
          <PhotoGrid photos={photos} />
        )}
      </div>

      <BottomNav />
    </div>
  );
}
