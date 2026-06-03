'use client';

import { useState, useRef } from 'react';
import { motion, useMotionValue, useTransform, useAnimation, PanInfo } from 'framer-motion';
import { Heart, X, Star, MapPin } from 'lucide-react';
import { getAvatarUrl } from '@/lib/utils';

interface Profile {
  id: string;
  name: string;
  age: number;
  bio?: string;
  location?: string;
  interests: string[];
  photos: string[];
  compatibility?: { score: number; reason: string };
}

interface SwipeCardProps {
  profile: Profile;
  onLike: () => void;
  onPass: () => void;
  onSuper: () => void;
  isTop: boolean;
}

export default function SwipeCard({ profile, onLike, onPass, onSuper, isTop }: SwipeCardProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const controls = useAnimation();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const passOpacity = useTransform(x, [-20, -120], [0, 1]);

  const handleDragEnd = async (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const { offset, velocity } = info;
    const swipeThreshold = 100;
    const velocityThreshold = 500;

    if (offset.x > swipeThreshold || velocity.x > velocityThreshold) {
      await controls.start({ x: 600, opacity: 0, transition: { duration: 0.3 } });
      onLike();
    } else if (offset.x < -swipeThreshold || velocity.x < -velocityThreshold) {
      await controls.start({ x: -600, opacity: 0, transition: { duration: 0.3 } });
      onPass();
    } else {
      controls.start({ x: 0, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } });
    }
  };

  const handleLike = async () => {
    await controls.start({ x: 600, opacity: 0, transition: { duration: 0.3 } });
    onLike();
  };

  const handlePass = async () => {
    await controls.start({ x: -600, opacity: 0, transition: { duration: 0.3 } });
    onPass();
  };

  const photos = profile.photos.length > 0 ? profile.photos : [getAvatarUrl([], profile.name)];

  return (
    <motion.div
      className="absolute inset-0 swipe-card cursor-grab active:cursor-grabbing"
      style={{ x, y, rotate }}
      animate={controls}
      drag={isTop ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.8}
      onDragEnd={handleDragEnd}
    >
      <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-card">
        {/* Photo */}
        <img
          src={photos[photoIndex]}
          alt={profile.name}
          className="w-full h-full object-cover"
          draggable={false}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-card-gradient" />

        {/* Photo dots */}
        {photos.length > 1 && (
          <div className="absolute top-4 left-0 right-0 flex justify-center gap-1.5">
            {photos.map((_, i) => (
              <button
                key={i}
                onClick={() => setPhotoIndex(i)}
                className={`h-1 rounded-full transition-all duration-200 ${
                  i === photoIndex ? 'w-6 bg-white' : 'w-3 bg-white/40'
                }`}
              />
            ))}
          </div>
        )}

        {/* Like/Pass indicators */}
        <motion.div
          style={{ opacity: likeOpacity }}
          className="absolute top-10 left-6 bg-green-500 text-white font-bold text-2xl px-4 py-2 rounded-2xl border-4 border-green-500 rotate-[-20deg]"
        >
          LIKE 💚
        </motion.div>
        <motion.div
          style={{ opacity: passOpacity }}
          className="absolute top-10 right-6 bg-red-500 text-white font-bold text-2xl px-4 py-2 rounded-2xl border-4 border-red-500 rotate-[20deg]"
        >
          PASS ✗
        </motion.div>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          {/* Compatibility */}
          {profile.compatibility && (
            <div className="mb-3 flex items-center gap-2">
              <div className="bg-dark-card/80 backdrop-blur-sm rounded-2xl px-3 py-1.5 flex items-center gap-2">
                <div
                  className="w-16 h-1.5 rounded-full bg-white/20 overflow-hidden"
                >
                  <div
                    className="h-full bg-spark-gradient rounded-full"
                    style={{ width: `${profile.compatibility.score}%` }}
                  />
                </div>
                <span className="text-xs text-white/80 font-medium">
                  {profile.compatibility.score}% match
                </span>
              </div>
            </div>
          )}

          <div className="flex items-end justify-between mb-2">
            <div>
              <h2 className="text-2xl font-bold">
                {profile.name}, {profile.age}
              </h2>
              {profile.location && (
                <div className="flex items-center gap-1 text-white/70 text-sm mt-0.5">
                  <MapPin size={13} />
                  {profile.location}
                </div>
              )}
            </div>
          </div>

          {profile.bio && (
            <p className="text-white/80 text-sm mb-3 line-clamp-2">{profile.bio}</p>
          )}

          {/* Interests */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {profile.interests.slice(0, 4).map((interest) => (
              <span
                key={interest}
                className="text-xs bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-full text-white"
              >
                {interest}
              </span>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handlePass}
              className="w-14 h-14 rounded-full bg-dark-card/80 backdrop-blur-sm border border-white/10 flex items-center justify-center transition-all hover:scale-110 hover:border-red-400"
            >
              <X size={24} className="text-red-400" />
            </button>
            <button
              onClick={onSuper}
              className="w-12 h-12 rounded-full bg-dark-card/80 backdrop-blur-sm border border-white/10 flex items-center justify-center transition-all hover:scale-110 hover:border-yellow-400"
            >
              <Star size={20} className="text-yellow-400" />
            </button>
            <button
              onClick={handleLike}
              className="w-14 h-14 rounded-full bg-spark-gradient flex items-center justify-center shadow-spark transition-all hover:scale-110"
            >
              <Heart size={24} className="text-white" fill="white" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
