import { useState } from 'react';
import type { Room, MealOption } from '../../types';
import { MEAL_LABELS } from '../../types';

interface Props {
  room: Room;
  checkIn: string;
  checkOut: string;
  onSelect(room: Room, meal: MealOption): void;
}

const MEAL_ICONS: Record<string, string> = {
  RoomOnly: '🛏️',
  Breakfast: '☕',
  HalfBoard: '🍽️',
  FullBoard: '🍴',
};

export default function RoomVariantCard({ room, checkIn, checkOut, onSelect }: Props) {
  const [selectedMeal, setSelectedMeal] = useState<MealOption>(room.mealOptions[0]);
  const nights = checkIn && checkOut
    ? Math.max(1, (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)
    : 1;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {room.imageUrl ? (
        <img src={room.imageUrl} alt={room.type} className="w-full h-36 object-cover" />
      ) : (
        <div className="bg-gradient-to-r from-indigo-50 to-blue-50 h-36 flex items-center justify-center">
          <span className="text-3xl opacity-40">🛏️</span>
        </div>
      )}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-4 py-3 flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-gray-900">{room.type}</h4>
          <p className="text-xs text-gray-500 mt-0.5">
            {room.sizeSqft} sqft · {room.bedType} · Up to {room.maxOccupancy} guests
          </p>
        </div>
        <div className="text-right">
          <div className="text-blue-700 font-bold">₹{selectedMeal.pricePerNight.toLocaleString()}</div>
          <div className="text-xs text-gray-400">per night</div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex flex-wrap gap-1 mb-3">
          {room.amenities.map(a => (
            <span key={a} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{a}</span>
          ))}
        </div>

        <p className="text-xs font-medium text-gray-600 mb-2">Meal Plan</p>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {room.mealOptions.map(m => (
            <button
              key={m.plan}
              onClick={() => setSelectedMeal(m)}
              className={`p-2.5 rounded-lg border text-left transition-colors ${
                selectedMeal.plan === m.plan
                  ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-base mb-0.5">{MEAL_ICONS[m.plan]}</div>
              <div className="text-xs font-medium text-gray-800">{MEAL_LABELS[m.plan]}</div>
              <div className="text-xs text-blue-600 font-semibold">₹{m.pricePerNight.toLocaleString()}/night</div>
            </button>
          ))}
        </div>

        <div className="bg-gray-50 rounded-lg p-2.5 mb-3 flex justify-between items-center">
          <span className="text-sm text-gray-600">{nights} night{nights > 1 ? 's' : ''} total</span>
          <span className="font-bold text-gray-900">₹{(selectedMeal.pricePerNight * nights).toLocaleString()}</span>
        </div>

        <button
          onClick={() => onSelect(room, selectedMeal)}
          className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-sm"
        >
          Select This Room
        </button>
      </div>
    </div>
  );
}
