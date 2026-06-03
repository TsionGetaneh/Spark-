'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, MapPin, Save, X, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import BottomNav from '@/components/layout/BottomNav';
import { getAvatarUrl } from '@/lib/utils';

const INTERESTS = [
  'Travel', 'Music', 'Fitness', 'Cooking', 'Art', 'Gaming', 'Reading',
  'Movies', 'Hiking', 'Photography', 'Yoga', 'Coffee', 'Wine', 'Dance',
  'Pets', 'Fashion', 'Tech', 'Sports', 'Nature', 'Meditation',
];

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    interests: user?.interests || [],
    photos: user?.photos || [],
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setForm((prev) => ({
            ...prev,
            photos: [...prev.photos, e.target!.result as string],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
  });

  const toggleInterest = (interest: string) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(form);
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="page-container bg-dark">
      {/* Hero */}
      <div className="relative h-64">
        <img
          src={getAvatarUrl(user.photos, user.name)}
          alt={user.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />

        {editing && (
          <div
            {...getRootProps()}
            className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer"
          >
            <input {...getInputProps()} />
            <div className="text-center">
              <Camera size={28} className="text-white mx-auto mb-1" />
              <p className="text-sm text-white">Change photo</p>
            </div>
          </div>
        )}

        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="text-white/70">{user.age} · {user.gender}</p>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className={`px-4 py-2 rounded-2xl text-sm font-medium transition-all ${
              editing ? 'bg-white/20 text-white' : 'bg-spark-gradient text-white shadow-spark'
            }`}
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {editing ? (
          <>
            {/* Edit name */}
            <div>
              <label className="text-sm text-white/50 mb-1.5 block">Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="spark-input"
              />
            </div>

            {/* Edit bio */}
            <div>
              <label className="text-sm text-white/50 mb-1.5 block">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell your story..."
                className="spark-input min-h-[80px] resize-none"
                maxLength={300}
              />
            </div>

            {/* Edit location */}
            <div>
              <label className="text-sm text-white/50 mb-1.5 block">Location</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="City, Country"
                  className="spark-input pl-10"
                />
              </div>
            </div>

            {/* Edit interests */}
            <div>
              <label className="text-sm text-white/50 mb-2 block">Interests</label>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((interest) => (
                  <button
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      form.interests.includes(interest)
                        ? 'bg-primary text-white'
                        : 'bg-dark-elevated border border-white/10 text-white/60'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-spark w-full flex items-center justify-center gap-2"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save size={16} /> Save Changes
                </>
              )}
            </button>
          </>
        ) : (
          <>
            {user.bio && (
              <div className="spark-card p-4">
                <p className="text-white/80 leading-relaxed">{user.bio}</p>
                {user.location && (
                  <div className="flex items-center gap-1.5 mt-3 text-white/50 text-sm">
                    <MapPin size={14} />
                    {user.location}
                  </div>
                )}
              </div>
            )}

            {user.interests.length > 0 && (
              <div>
                <p className="text-sm text-white/50 mb-2">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 rounded-full text-sm bg-dark-card border border-white/10 text-white/80"
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Photos grid */}
            {user.photos.length > 1 && (
              <div>
                <p className="text-sm text-white/50 mb-2">Photos</p>
                <div className="grid grid-cols-3 gap-2">
                  {user.photos.map((photo, i) => (
                    <div key={i} className="aspect-square rounded-2xl overflow-hidden">
                      <img src={photo} alt="" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
