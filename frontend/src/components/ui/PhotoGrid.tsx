'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Photo {
  id: string;
  url: string;
  caption?: string;
  aiCaption?: string;
  takenAt: string;
  uploader: { id: string; name: string };
}

interface PhotoGridProps {
  photos: Photo[];
  onCaption?: (id: string, caption: string) => void;
}

export default function PhotoGrid({ photos, onCaption }: PhotoGridProps) {
  const [selected, setSelected] = useState<Photo | null>(null);

  return (
    <>
      <div className="columns-2 gap-3 space-y-3">
        {photos.map((photo, i) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="relative break-inside-avoid rounded-2xl overflow-hidden cursor-pointer group"
            onClick={() => setSelected(photo)}
          >
            <img
              src={photo.url}
              alt={photo.caption || photo.aiCaption || 'Photo'}
              className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-2">
              <p className="text-xs text-white truncate">
                {photo.caption || photo.aiCaption}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col"
            onClick={() => setSelected(null)}
          >
            <div className="flex justify-end p-4">
              <button onClick={() => setSelected(null)} className="text-white/70 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
              <div className="max-w-sm w-full">
                <img
                  src={selected.url}
                  alt=""
                  className="w-full rounded-3xl object-cover max-h-[60vh]"
                />

                <div className="mt-4 space-y-2">
                  {selected.caption && (
                    <p className="text-white/90 text-center font-medium">{selected.caption}</p>
                  )}
                  {selected.aiCaption && !selected.caption && (
                    <div className="flex items-center gap-2 justify-center">
                      <Sparkles size={14} className="text-primary" />
                      <p className="text-white/70 text-sm italic">{selected.aiCaption}</p>
                    </div>
                  )}
                  <p className="text-white/40 text-xs text-center">
                    {formatDate(selected.takenAt)} · by {selected.uploader.name}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
