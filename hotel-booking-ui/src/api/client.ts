import type { Hotel, Booking, BookingRequest } from '../types';

const BASE = '/api';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `API error ${res.status}`);
  }
  return res.json();
}

export const api = {
  searchHotels(city: string, checkIn: string, checkOut: string, options?: {
    minStars?: number; maxPrice?: number; locality?: string;
  }): Promise<Hotel[]> {
    const params = new URLSearchParams({ city, checkIn, checkOut });
    if (options?.minStars) params.set('minStars', String(options.minStars));
    if (options?.maxPrice) params.set('maxPrice', String(options.maxPrice));
    if (options?.locality) params.set('locality', options.locality);
    return get(`/hotels/search?${params}`);
  },

  getHotel(id: string): Promise<Hotel> {
    return get(`/hotels/${id}`);
  },

  createBooking(req: BookingRequest): Promise<Booking> {
    return post('/bookings', req);
  },

  getBooking(id: string): Promise<Booking> {
    return get(`/bookings/${id}`);
  },
};
