import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBookingStore } from '../store/bookingStore';
import { api } from '../api/client';
import { MEAL_LABELS } from '../types';

export default function CheckoutPage() {
  const { hotel, room, mealOption, checkIn, checkOut, clear } = useBookingStore();
  const navigate = useNavigate();

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!hotel || !room || !mealOption) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500 mb-4">No room selected.</p>
        <button onClick={() => navigate('/')} className="text-blue-600 hover:underline">
          Start a new search
        </button>
      </div>
    );
  }

  const nights = Math.max(1, (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000);
  const total = mealOption.pricePerNight * nights;

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) { setError('Please enter your name.'); return; }
    setLoading(true);
    setError('');
    try {
      const booking = await api.createBooking({
        hotelId: hotel.id,
        roomId: room.id,
        mealPlan: mealOption.plan,
        checkIn,
        checkOut,
        guestName,
        guestEmail,
        guests,
      });
      clear();
      navigate(`/confirmation/${booking.bookingId}`, { state: { booking } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-blue-600 hover:underline mb-6 inline-flex items-center gap-1">
        ← Back to hotel
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Complete Your Booking</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Summary */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 h-fit">
          <h2 className="font-semibold text-gray-800 mb-4 text-sm uppercase tracking-wide">Booking Summary</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Hotel</span>
              <span className="font-medium text-gray-900 text-right max-w-40">{hotel.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Room</span>
              <span className="font-medium text-gray-900">{room.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Meal Plan</span>
              <span className="font-medium text-gray-900">{MEAL_LABELS[mealOption.plan]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Check-in</span>
              <span className="font-medium text-gray-900">{checkIn}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Check-out</span>
              <span className="font-medium text-gray-900">{checkOut}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Nights</span>
              <span className="font-medium text-gray-900">{nights}</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between">
              <span className="text-gray-500">Per night</span>
              <span className="font-medium text-gray-900">₹{mealOption.pricePerNight.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-3 mt-4 flex justify-between items-center">
            <span className="font-semibold text-blue-800">Total</span>
            <span className="text-xl font-bold text-blue-700">₹{total.toLocaleString()}</span>
          </div>
        </div>

        {/* Guest form */}
        <form onSubmit={handleBooking} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-semibold text-gray-800 text-sm uppercase tracking-wide">Guest Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={guestName}
              onChange={e => setGuestName(e.target.value)}
              placeholder="John Smith"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={guestEmail}
              onChange={e => setGuestEmail(e.target.value)}
              placeholder="john@example.com"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of Guests</label>
            <select
              value={guests}
              onChange={e => setGuests(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: room.maxOccupancy }, (_, i) => i + 1).map(n => (
                <option key={n} value={n}>{n} guest{n > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Confirming…' : `Confirm Booking · ₹${total.toLocaleString()}`}
          </button>

          <p className="text-xs text-gray-400 text-center">No payment required — demo booking</p>
        </form>
      </div>
    </div>
  );
}
