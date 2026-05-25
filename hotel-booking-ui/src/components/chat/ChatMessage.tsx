import type { ChatMessage as ChatMessageType } from '../../types';
import type { Hotel } from '../../types';
import HotelCard from '../hotels/HotelCard';

interface Props {
  message: ChatMessageType;
  checkIn?: string;
  checkOut?: string;
}

function parseHotels(data: unknown): Hotel[] | null {
  if (!data) return null;
  if (Array.isArray(data)) return data as Hotel[];
  const d = data as Record<string, unknown>;
  if (d.hotels && Array.isArray(d.hotels)) return d.hotels as Hotel[];
  if (d.id && d.name && d.rooms) return [data as Hotel];
  return null;
}

export default function ChatMessage({ message, checkIn, checkOut }: Props) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    );
  }

  const hotels = parseHotels(message.hotelData);

  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm shrink-0">
        ✨
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        {message.content && (
          <div className="bg-white rounded-2xl rounded-tl-sm border border-gray-200 px-4 py-3 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
            {message.content}
          </div>
        )}

        {hotels && hotels.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-gray-400 ml-1">Found {hotels.length} hotel{hotels.length > 1 ? 's' : ''}:</p>
            <div className="grid grid-cols-1 gap-2">
              {hotels.map(h => (
                <HotelCard key={h.id} hotel={h} checkIn={checkIn} checkOut={checkOut} compact />
              ))}
            </div>
          </div>
        )}

        {message.toolName && !message.content && !hotels && (
          <div className="text-xs text-gray-400 italic">
            Used tool: {message.toolName.replace(/_/g, ' ')}
          </div>
        )}
      </div>
    </div>
  );
}
