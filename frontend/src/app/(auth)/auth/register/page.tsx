'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Eye, EyeOff, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: '',
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (parseInt(form.age) < 18) {
      setError('You must be 18 or older to use Spark');
      return;
    }

    try {
      await register({
        ...form,
        age: parseInt(form.age),
      });
      router.push('/onboarding');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  return (
    <div className="spark-card p-6">
      <h2 className="text-2xl font-bold mb-1">Start your story ✨</h2>
      <p className="text-white/50 text-sm mb-6">Create your Spark account (18+ only)</p>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl px-4 py-3 text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-white/60 mb-1.5 block">Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              className="spark-input"
              required
            />
          </div>
          <div>
            <label className="text-sm text-white/60 mb-1.5 block">Age</label>
            <input
              name="age"
              type="number"
              value={form.age}
              onChange={handleChange}
              placeholder="18+"
              min="18"
              max="99"
              className="spark-input"
              required
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-white/60 mb-1.5 block">Gender</label>
          <select
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className="spark-input"
            required
          >
            <option value="" disabled>Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>

        <div>
          <label className="text-sm text-white/60 mb-1.5 block">Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@email.com"
            className="spark-input"
            required
          />
        </div>

        <div>
          <label className="text-sm text-white/60 mb-1.5 block">Password</label>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              placeholder="Min 8 characters"
              minLength={8}
              className="spark-input pr-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <p className="text-xs text-white/30">
          By registering, you confirm you are 18+ and agree to our Terms & Privacy Policy.
        </p>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-spark w-full flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles size={18} />
              Create Account
            </>
          )}
        </button>
      </form>

      <p className="text-center text-white/50 text-sm mt-6">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
