import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { Hotel, Room, MealOption } from '../types';
import { useBookingStore } from '../store/bookingStore';
import RoomVariantCard from '../components/hotels/RoomVariantCard';

function Stars({ count }: { count: number }) {
  return <span className="text-amber-400">{'★'.repeat(count)}{'☆'.repeat(5 - count)}</span>;
}

export default function HotelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setSelection = useBookingStore(s => s.setSelection);

  const checkIn = searchParams.get('checkIn') ?? '';
  const checkOut = searchParams.get('checkOut') ?? '';

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.getHotel(id)
      .then(setHotel)
      .catch(() => setError('Hotel not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSelect = (room: Room, meal: MealOption) => {
    if (!hotel) return;
    setSelection(hotel, room, meal, checkIn, checkOut);
    navigate('/checkout');
  };

  if (loading) return (
    <div className="text-center py-24 text-gray-500">
      <div className="text-3xl animate-pulse mb-3">🏨</div>
      <p>Loading hotel details…</p>
    </div>
  );

  if (error || !hotel) return (
    <div className="text-center py-24 text-red-500">{error || 'Hotel not found.'}</div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-blue-600 hover:underline mb-4 inline-flex items-center gap-1"
      >
        ← Back to results
      </button>

      {/* Hero section */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mb-8">
        {hotel.imageUrls?.[0] ? (
          <img
            src={hotel.imageUrls[0]}
            alt={hotel.name}
            className="w-full h-60 object-cover"
          />
        ) : (
          <div className="bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 h-60 flex items-center justify-center">
            <span className="text-7xl opacity-50">🏨</span>
          </div>
        )}
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{hotel.name}</h1>
              <p className="text-gray-500 text-sm mb-2">📍 {hotel.address}</p>
              <Stars count={hotel.stars} />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-700">₹{hotel.pricePerNight.toLocaleString()}</div>
              <div className="text-sm text-gray-400">starting / night</div>
            </div>
          </div>

          <p className="text-gray-600 mt-4 text-sm leading-relaxed">{hotel.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          {/* Amenities */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h2 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {hotel.amenities.map(a => (
                <span key={a} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">{a}</span>
              ))}
            </div>
          </div>

          {/* Nearby landmarks */}
          {hotel.nearbyLandmarks?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h2 className="font-semibold text-gray-800 mb-3 text-sm uppercase tracking-wide">Nearby</h2>
              <ul className="space-y-1">
                {hotel.nearbyLandmarks.map(l => (
                  <li key={l} className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="text-gray-300">📌</span>{l}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Dates info */}
          {checkIn && checkOut && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h2 className="font-semibold text-blue-800 mb-2 text-sm">Your Stay</h2>
              <p className="text-sm text-blue-700">Check-in: <strong>{checkIn}</strong></p>
              <p className="text-sm text-blue-700">Check-out: <strong>{checkOut}</strong></p>
            </div>
          )}
        </div>

        {/* Rooms */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="font-semibold text-gray-900 text-lg">Choose Your Room</h2>
          {hotel.rooms.map(room => (
            <RoomVariantCard
              key={room.id}
              room={room}
              checkIn={checkIn}
              checkOut={checkOut}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
