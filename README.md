# Agentic AI Hotel Booking

A full-stack demo of Agentic AI patterns — hotel search, comparison, and autonomous booking via an AI chat agent.

## Stack

- **Backend**: .NET 8 Web API, in-memory state, provider-agnostic AI layer
- **Frontend**: Vite + React + TypeScript + Tailwind CSS
- **AI**: Claude (default) or OpenAI — swap via config, no code changes

## Quick Start

### 1. Configure your AI API key

Edit `HotelBooking.Api/appsettings.json`:

```json
{
  "AI": {
    "Provider": "claude",
    "ApiKey": "sk-ant-YOUR_KEY_HERE",
    "Model": "claude-sonnet-4-6",
    "BaseUrl": "https://api.anthropic.com"
  }
}
```

To use OpenAI instead:

```json
{
  "AI": {
    "Provider": "openai",
    "ApiKey": "sk-YOUR_OPENAI_KEY",
    "Model": "gpt-4o",
    "BaseUrl": "https://api.openai.com"
  }
}
```

### 2. Run the backend

```bash
cd HotelBooking.Api
dotnet run
# API runs at http://localhost:5000
```

### 3. Run the frontend

```bash
cd hotel-booking-ui
npm install
npm run dev
# UI runs at http://localhost:5173
```

## Features

### Manual Booking Flow

1. **Home** — pick city (Chennai/Bangalore/Mumbai) + dates
2. **Search Results** — filter by stars, price, locality
3. **Hotel Detail** — view amenities, compare room types & meal plans
4. **Checkout** — enter guest details, confirm
5. **Confirmation** — booking reference shown

### AI Agent Chat (`/chat`)

The agent autonomously uses 5 tools:

- `search_hotels` — filter by city, dates, stars, price
- `get_hotel_details` — full room and meal plan info
- `check_availability` — check if a room is free
- `book_hotel` — confirm and create booking
- `parse_travel_document` — extract city/dates from pasted tickets

**Try these prompts:**

- _"Book a 5-star hotel in Mumbai from Dec 10-14 near Marine Drive"_
- _"Find something under ₹6000/night in Bangalore near Whitefield"_
- Paste an IPL ticket or flight PNR text — the agent extracts destination and dates, then searches

## Project Structure

```
agentic-hotel-booking/
├── HotelBooking.Api/          # .NET 8 Web API
│   ├── AI/                    # Provider interface + Claude/OpenAI implementations
│   ├── Services/              # HotelService, BookingService, AgentService, ToolExecutor
│   ├── Controllers/           # REST + SSE endpoints
│   └── Data/hotels.json       # 15 static hotels (5 per city)
└── hotel-booking-ui/          # Vite React TypeScript
    └── src/
        ├── pages/             # 6 pages (Home, Search, Detail, Checkout, Confirmation, Chat)
        ├── components/        # HotelCard, RoomVariantCard, FilterPanel, Chat components
        ├── api/client.ts      # Typed fetch wrappers
        └── store/             # Zustand booking state
```
