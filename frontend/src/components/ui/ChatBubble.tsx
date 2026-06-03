import { formatTime } from '@/lib/utils';
import { Check, CheckCheck } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  senderId: string;
  type: string;
  read: boolean;
  createdAt: string;
  sender: { id: string; name: string; photos: string[] };
}

interface ChatBubbleProps {
  message: Message;
  isOwn: boolean;
}

export default function ChatBubble({ message, isOwn }: ChatBubbleProps) {
  return (
    <div className={`flex gap-2 mb-3 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isOwn && (
        <img
          src={message.sender.photos[0] || `https://api.dicebear.com/8.x/notionists/svg?seed=${message.sender.name}`}
          alt={message.sender.name}
          className="w-7 h-7 rounded-full object-cover flex-shrink-0 mt-auto"
        />
      )}

      <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {message.type === 'image' ? (
          <img
            src={message.content}
            alt="Shared image"
            className={`rounded-2xl max-w-full object-cover ${
              isOwn ? 'rounded-br-sm' : 'rounded-bl-sm'
            }`}
          />
        ) : (
          <div
            className={`px-4 py-2.5 rounded-3xl text-sm leading-relaxed ${
              isOwn
                ? 'bg-spark-gradient text-white rounded-br-sm'
                : 'bg-dark-elevated text-white rounded-bl-sm border border-white/5'
            }`}
          >
            {message.content}
          </div>
        )}

        <div className={`flex items-center gap-1 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
          <span className="text-xs text-white/30">{formatTime(message.createdAt)}</span>
          {isOwn && (
            <span className="text-white/30">
              {message.read ? (
                <CheckCheck size={13} className="text-primary" />
              ) : (
                <Check size={13} />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
