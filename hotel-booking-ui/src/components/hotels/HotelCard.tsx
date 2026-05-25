import { useNavigate } from 'react-router-dom';
import type { Hotel } from '../../types';

interface Props {
  hotel: Hotel;
  checkIn?: string;
  checkOut?: string;
  compact?: boolean;
}

function Stars({ count }: { count: number }) {
  return (
    <span className="text-amber-400 text-sm">
      {'★'.repeat(count)}{'☆'.repeat(5 - count)}
    </span>
  );
}

export default function HotelCard({ hotel, checkIn, checkOut, compact }: Props) {
  const navigate = useNavigate();

  const handleView = () => {
    const params = new URLSearchParams();
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    navigate(`/hotel/${hotel.id}?${params}`);
  };

  if (compact) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 flex items-center gap-3 hover:border-blue-300 transition-colors overflow-hidden">
        {hotel.thumbnailUrl ? (
          <img
            src={hotel.thumbnailUrl}
            alt={hotel.name}
            className="w-20 h-16 object-cover shrink-0"
          />
        ) : (
          <div className="w-20 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center shrink-0">
            <span className="text-2xl opacity-50">🏨</span>
          </div>
        )}
        <div className="flex-1 min-w-0 py-2 pr-2">
          <div className="font-semibold text-sm text-gray-900 truncate">{hotel.name}</div>
          <div className="text-xs text-gray-500">{hotel.locality} · {hotel.city}</div>
          <Stars count={hotel.stars} />
        </div>
        <div className="text-right shrink-0 pr-3">
          <div className="text-blue-700 font-bold text-sm">₹{hotel.pricePerNight.toLocaleString()}</div>
          <div className="text-xs text-gray-400">per night</div>
          <button
            onClick={handleView}
            className="mt-1 text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition-colors"
          >
            View
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {hotel.thumbnailUrl ? (
        <img
          src={hotel.thumbnailUrl}
          alt={hotel.name}
          className="w-full h-44 object-cover"
        />
      ) : (
        <div className="bg-gradient-to-br from-blue-100 to-indigo-100 h-44 flex items-center justify-center">
          <span className="text-5xl opacity-60">🏨</span>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-base leading-tight">{hotel.name}</h3>
          <Stars count={hotel.stars} />
        </div>
        <p className="text-sm text-gray-500 mb-2">📍 {hotel.locality}, {hotel.city}</p>
        <p className="text-xs text-gray-600 line-clamp-2 mb-3">{hotel.description}</p>

        <div className="flex flex-wrap gap-1 mb-3">
          {hotel.amenities.slice(0, 4).map(a => (
            <span key={a} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{a}</span>
          ))}
          {hotel.amenities.length > 4 && (
            <span className="text-xs text-gray-400">+{hotel.amenities.length - 4} more</span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-xl font-bold text-blue-700">₹{hotel.pricePerNight.toLocaleString()}</span>
            <span className="text-xs text-gray-400 ml-1">/ night</span>
          </div>
          <button
            onClick={handleView}
            className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}
