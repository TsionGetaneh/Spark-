'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, MessageCircle, Heart, Users, User } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function BottomNav() {
  const pathname = usePathname();
  const { hasCouple } = useAuthStore();

  const links = hasCouple
    ? [
        { href: '/couples', icon: Heart, label: 'Us' },
        { href: '/couples/games', icon: '🎭', label: 'Games' },
        { href: '/couples/felt', icon: '💭', label: 'Felt' },
        { href: '/couples/photos', icon: '📸', label: 'Photos' },
        { href: '/profile', icon: User, label: 'Profile' },
      ]
    : [
        { href: '/discover', icon: Compass, label: 'Discover' },
        { href: '/matches', icon: MessageCircle, label: 'Matches' },
        { href: '/profile', icon: User, label: 'Profile' },
      ];

  return (
    <nav className="bottom-nav border-t border-white/5">
      <div className="flex items-center justify-around px-2 py-2 max-w-md mx-auto">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(link.href + '/');
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-2xl transition-all duration-200 ${
                active ? 'text-primary' : 'text-white/40 hover:text-white/70'
              }`}
            >
              {typeof link.icon === 'string' ? (
                <span className={`text-xl transition-all ${active ? 'scale-110' : ''}`}>{link.icon}</span>
              ) : (
                <link.icon
                  size={22}
                  className={`transition-all ${active ? 'stroke-primary' : ''}`}
                  strokeWidth={active ? 2.5 : 1.8}
                />
              )}
              <span className={`text-xs font-medium ${active ? 'text-primary' : ''}`}>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
