'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { useAuthStore } from '@/store/authStore';
import { Camera, MapPin, Sparkles, Plus, X, ChevronRight } from 'lucide-react';
import api from '@/lib/api';

const INTERESTS = [
  'Travel', 'Music', 'Fitness', 'Cooking', 'Art', 'Gaming', 'Reading',
  'Movies', 'Hiking', 'Photography', 'Yoga', 'Coffee', 'Wine', 'Dance',
  'Pets', 'Fashion', 'Tech', 'Sports', 'Nature', 'Meditation',
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateProfile } = useAuthStore();
  const [step, setStep] = useState(1);
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    try {
      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('photo', file);
        // For onboarding we use profile photos via profile update with base64
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setPhotos((prev) => [...prev, e.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      }
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 6,
  });

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await updateProfile({ bio, location, interests, photos });
      router.push('/discover');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark p-4">
      <div className="max-w-sm mx-auto pt-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">✨</div>
          <h1 className="text-2xl font-bold">Set up your profile</h1>
          <p className="text-white/50 text-sm mt-1">Step {step} of 3</p>
          <div className="flex gap-2 mt-3 justify-center">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1 rounded-full transition-all duration-300 ${
                  s <= step ? 'w-8 bg-primary' : 'w-4 bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Photos */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Add your photos 📸</h2>
            <p className="text-white/50 text-sm">Show your best self. Add up to 6 photos.</p>

            <div className="grid grid-cols-3 gap-2">
              {photos.map((photo, i) => (
                <div key={i} className="relative aspect-square rounded-2xl overflow-hidden">
                  <img src={photo} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setPhotos((p) => p.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              {photos.length < 6 && (
                <div
                  {...getRootProps()}
                  className={`aspect-square rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all ${
                    isDragActive ? 'border-primary bg-primary/10' : 'border-white/20 hover:border-primary/50'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="text-center">
                    <Camera size={20} className="text-white/40 mx-auto mb-1" />
                    <p className="text-xs text-white/30">Add</p>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={photos.length === 0}
              className="btn-spark w-full flex items-center justify-center gap-2 disabled:opacity-40 mt-4"
            >
              Continue <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* Step 2: Bio + Location */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">About you ✍️</h2>

            <div>
              <label className="text-sm text-white/60 mb-1.5 block">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write something fun about yourself..."
                className="spark-input min-h-[100px] resize-none"
                maxLength={300}
              />
              <p className="text-xs text-white/30 mt-1 text-right">{bio.length}/300</p>
            </div>

            <div>
              <label className="text-sm text-white/60 mb-1.5 block">Location</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, Country"
                  className="spark-input pl-10"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(1)} className="btn-outline flex-1">Back</button>
              <button onClick={() => setStep(3)} className="btn-spark flex-1 flex items-center justify-center gap-2">
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Interests */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Your interests 🌟</h2>
            <p className="text-white/50 text-sm">Pick at least 3 that match you</p>

            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                    interests.includes(interest)
                      ? 'bg-primary text-white shadow-spark'
                      : 'bg-dark-elevated border border-white/10 text-white/70 hover:border-primary/50'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>

            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(2)} className="btn-outline flex-1">Back</button>
              <button
                onClick={handleFinish}
                disabled={interests.length < 3 || saving}
                className="btn-spark flex-1 flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles size={18} /> Let's Go!
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
