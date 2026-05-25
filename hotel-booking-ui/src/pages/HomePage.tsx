import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CITIES = ['Chennai', 'Bangalore', 'Mumbai'];

export default function HomePage() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [city, setCity] = useState('Chennai');
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);

  const handleSearch = (e: { preventDefault(): void }) => {
    e.preventDefault();
    navigate(`/search?city=${city}&checkIn=${checkIn}&checkOut=${checkOut}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-4xl">🏨</span>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Agentara</h1>
          </div>
          <p className="text-blue-100 text-lg mb-10">
            AI-powered hotel booking across Chennai, Bangalore & Mumbai — search manually or let the agent do it for you.
          </p>

          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl shadow-2xl p-6 text-left grid grid-cols-1 md:grid-cols-4 gap-4"
          >
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">City</label>
              <select
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CITIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Check-in</label>
              <input
                type="date"
                value={checkIn}
                min={today}
                onChange={e => setCheckIn(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Check-out</label>
              <input
                type="date"
                value={checkOut}
                min={checkIn || today}
                onChange={e => setCheckOut(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-base"
              >
                Search Hotels
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="p-6">
            <div className="text-4xl mb-3">🔍</div>
            <h3 className="font-semibold text-lg mb-2 text-gray-900">Smart Search</h3>
            <p className="text-gray-500 text-sm">Filter by stars, price, and locality across 15 curated hotels.</p>
          </div>
          <div className="p-6">
            <div className="text-4xl mb-3">✨</div>
            <h3 className="font-semibold text-lg mb-2 text-gray-900">AI Agent Booking</h3>
            <p className="text-gray-500 text-sm">Tell the AI your preferences or paste a flight/event ticket — it books for you.</p>
          </div>
          <div className="p-6">
            <div className="text-4xl mb-3">🍽️</div>
            <h3 className="font-semibold text-lg mb-2 text-gray-900">Meal Plan Options</h3>
            <p className="text-gray-500 text-sm">Choose Room Only, Breakfast, Half Board, or Full Board on every room.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
