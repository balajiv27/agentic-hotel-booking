import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { Booking } from '../types';
import { MEAL_LABELS } from '../types';

export default function ConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [booking, setBooking] = useState<Booking | null>(location.state?.booking ?? null);
  const [loading, setLoading] = useState(!booking);

  useEffect(() => {
    if (booking || !id) return;
    api.getBooking(id)
      .then(setBooking)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-24 text-gray-500 animate-pulse">Loading confirmation…</div>;
  if (!booking) return <div className="text-center py-24 text-gray-500">Booking not found.</div>;

  const nights = Math.max(1, (new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / 86400000);

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Hotel Booked!</h1>
        <p className="text-gray-500">Your reservation is confirmed. Have a great stay!</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white text-center">
          <p className="text-blue-100 text-xs uppercase tracking-wider mb-1">Booking Reference</p>
          <p className="text-3xl font-bold tracking-widest">{booking.bookingId}</p>
        </div>

        <div className="p-5 space-y-3 text-sm">
          <Row label="Hotel" value={booking.hotel.name} />
          <Row label="Location" value={`${booking.hotel.locality}, ${booking.hotel.city}`} />
          <Row label="Room" value={booking.room.type} />
          <Row label="Meal Plan" value={MEAL_LABELS[booking.mealPlan] ?? booking.mealPlan} />
          <Row label="Check-in" value={booking.checkIn} />
          <Row label="Check-out" value={booking.checkOut} />
          <Row label="Duration" value={`${nights} night${nights > 1 ? 's' : ''}`} />
          <Row label="Guest" value={booking.guestName} />
          <Row label="Guests" value={String(booking.guests)} />

          <div className="border-t border-gray-100 pt-3 flex justify-between font-bold">
            <span className="text-gray-700">Total Paid</span>
            <span className="text-blue-700 text-lg">₹{booking.totalPrice.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          onClick={() => navigate('/')}
          className="flex-1 border border-gray-200 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition-colors text-sm"
        >
          Book Another
        </button>
        <button
          onClick={() => navigate('/chat')}
          className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors text-sm flex items-center justify-center gap-2"
        >
          <span>✨</span> Try AI Agent
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900 text-right">{value}</span>
    </div>
  );
}
