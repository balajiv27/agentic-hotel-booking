import { create } from 'zustand';
import type { Hotel, Room, MealOption } from '../types';

interface BookingState {
  hotel: Hotel | null;
  room: Room | null;
  mealOption: MealOption | null;
  checkIn: string;
  checkOut: string;
  setSelection(hotel: Hotel, room: Room, mealOption: MealOption, checkIn: string, checkOut: string): void;
  clear(): void;
}

export const useBookingStore = create<BookingState>((set) => ({
  hotel: null,
  room: null,
  mealOption: null,
  checkIn: '',
  checkOut: '',
  setSelection(hotel, room, mealOption, checkIn, checkOut) {
    set({ hotel, room, mealOption, checkIn, checkOut });
  },
  clear() {
    set({ hotel: null, room: null, mealOption: null, checkIn: '', checkOut: '' });
  },
}));
