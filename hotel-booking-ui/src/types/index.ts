export interface MealOption {
  plan: 'RoomOnly' | 'Breakfast' | 'HalfBoard' | 'FullBoard';
  code: string;
  pricePerNight: number;
}

export interface Room {
  id: string;
  type: string;
  maxOccupancy: number;
  sizeSqft: number;
  bedType: string;
  amenities: string[];
  imageUrl?: string;
  mealOptions: MealOption[];
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  locality: string;
  address: string;
  stars: number;
  pricePerNight: number;
  currency: string;
  description: string;
  amenities: string[];
  nearbyLandmarks: string[];
  thumbnailUrl?: string;
  imageUrls?: string[];
  rooms: Room[];
}

export interface Booking {
  bookingId: string;
  hotel: Hotel;
  room: Room;
  mealPlan: string;
  checkIn: string;
  checkOut: string;
  guestName: string;
  guestEmail: string;
  guests: number;
  totalPrice: number;
  createdAt: string;
}

export interface BookingRequest {
  hotelId: string;
  roomId: string;
  mealPlan: string;
  checkIn: string;
  checkOut: string;
  guestName: string;
  guestEmail: string;
  guests: number;
}

export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  hotelData?: { hotels?: Hotel[]; count?: number } | Hotel;
  toolName?: string;
  isStreaming?: boolean;
}

export type AgentChunkType = 'text' | 'tool_call' | 'tool_result' | 'error';

export interface AgentChunk {
  type: AgentChunkType;
  content?: string;
  toolName?: string;
  data?: unknown;
}

export const MEAL_LABELS: Record<string, string> = {
  RoomOnly: 'Room Only',
  Breakfast: 'Breakfast Included',
  HalfBoard: 'Half Board',
  FullBoard: 'Full Board',
};
