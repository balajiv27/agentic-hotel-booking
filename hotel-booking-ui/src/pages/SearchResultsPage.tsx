import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { Hotel } from '../types';
import HotelCard from '../components/hotels/HotelCard';
import FilterPanel from '../components/hotels/FilterPanel';

export default function SearchResultsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const city = params.get('city') ?? '';
  const checkIn = params.get('checkIn') ?? '';
  const checkOut = params.get('checkOut') ?? '';

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ minStars: 0, maxPrice: 0, locality: '' });

  useEffect(() => {
    if (!city || !checkIn || !checkOut) return;
    setLoading(true);
    setError('');
    api.searchHotels(city, checkIn, checkOut, {
      minStars: filters.minStars || undefined,
      maxPrice: filters.maxPrice || undefined,
      locality: filters.locality || undefined,
    })
      .then(setHotels)
      .catch(() => setError('Failed to load hotels. Is the backend running?'))
      .finally(() => setLoading(false));
  }, [city, checkIn, checkOut, filters]);

  const nights = checkIn && checkOut
    ? Math.max(1, (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)
    : 1;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Search summary bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-wrap items-center gap-4 justify-between">
        <div className="flex flex-wrap gap-3 text-sm text-gray-700">
          <span className="font-semibold text-gray-900">📍 {city}</span>
          <span>📅 {checkIn} → {checkOut}</span>
          <span className="text-blue-600 font-medium">{nights} night{nights > 1 ? 's' : ''}</span>
        </div>
        <button
          onClick={() => navigate('/')}
          className="text-sm text-blue-600 hover:underline"
        >
          Modify Search
        </button>
      </div>

      <div className="flex gap-6">
        {/* Filters */}
        <div className="w-56 shrink-0 hidden md:block">
          <FilterPanel filters={filters} onChange={setFilters} />
        </div>

        {/* Results */}
        <div className="flex-1">
          {loading && (
            <div className="text-center py-20 text-gray-500">
              <div className="text-3xl mb-3 animate-pulse">🏨</div>
              <p>Finding hotels in {city}…</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>
          )}

          {!loading && !error && hotels.length === 0 && (
            <div className="text-center py-20 text-gray-500">
              <div className="text-3xl mb-3">😕</div>
              <p>No hotels match your filters. Try relaxing the criteria.</p>
            </div>
          )}

          {!loading && hotels.length > 0 && (
            <>
              <p className="text-sm text-gray-500 mb-4">
                {hotels.length} hotel{hotels.length > 1 ? 's' : ''} found
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hotels.map(h => (
                  <HotelCard key={h.id} hotel={h} checkIn={checkIn} checkOut={checkOut} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
