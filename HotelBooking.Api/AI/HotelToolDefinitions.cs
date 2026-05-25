using System.Text.Json;

namespace HotelBooking.Api.AI;

public static class HotelToolDefinitions
{
    public static readonly IReadOnlyList<ToolDefinition> All = [
        new("search_hotels",
            "Search for available hotels in a city for given dates. Returns a list of matching hotels with pricing.",
            ParseSchema("""
            {
              "type": "object",
              "required": ["city", "check_in", "check_out"],
              "properties": {
                "city": { "type": "string", "enum": ["Chennai", "Bangalore", "Mumbai"], "description": "City to search hotels in" },
                "check_in": { "type": "string", "description": "Check-in date in YYYY-MM-DD format" },
                "check_out": { "type": "string", "description": "Check-out date in YYYY-MM-DD format" },
                "min_stars": { "type": "integer", "minimum": 1, "maximum": 5, "description": "Minimum star rating" },
                "max_price": { "type": "number", "description": "Maximum price per night in INR" },
                "locality": { "type": "string", "description": "Preferred locality or area within the city" }
              }
            }
            """)),

        new("get_hotel_details",
            "Get full details of a specific hotel including all room types, meal options, amenities, and pricing.",
            ParseSchema("""
            {
              "type": "object",
              "required": ["hotel_id"],
              "properties": {
                "hotel_id": { "type": "string", "description": "The hotel ID" }
              }
            }
            """)),

        new("check_availability",
            "Check if a specific room type in a hotel is available for the requested dates.",
            ParseSchema("""
            {
              "type": "object",
              "required": ["hotel_id", "room_id", "check_in", "check_out"],
              "properties": {
                "hotel_id": { "type": "string" },
                "room_id": { "type": "string" },
                "check_in": { "type": "string", "description": "YYYY-MM-DD" },
                "check_out": { "type": "string", "description": "YYYY-MM-DD" }
              }
            }
            """)),

        new("book_hotel",
            "Book a hotel room for a guest. Only call this after the user has confirmed they want to proceed with the booking. Returns a booking confirmation with reference number.",
            ParseSchema("""
            {
              "type": "object",
              "required": ["hotel_id", "room_id", "meal_plan", "check_in", "check_out", "guest_name", "guests"],
              "properties": {
                "hotel_id": { "type": "string" },
                "room_id": { "type": "string" },
                "meal_plan": { "type": "string", "enum": ["RoomOnly", "Breakfast", "HalfBoard", "FullBoard"] },
                "check_in": { "type": "string", "description": "YYYY-MM-DD" },
                "check_out": { "type": "string", "description": "YYYY-MM-DD" },
                "guest_name": { "type": "string" },
                "guest_email": { "type": "string" },
                "guests": { "type": "integer", "minimum": 1, "maximum": 4 }
              }
            }
            """)),

        new("parse_travel_document",
            "Parse a pasted travel document (flight PNR, IPL/cricket match ticket, train ticket, concert pass, event confirmation) to extract the destination city, travel dates, and context. Use this when the user pastes ticket or booking confirmation text.",
            ParseSchema("""
            {
              "type": "object",
              "required": ["raw_text"],
              "properties": {
                "raw_text": { "type": "string", "description": "The full text of the pasted travel document or ticket" }
              }
            }
            """))
    ];

    private static JsonElement ParseSchema(string json)
    {
        using var doc = JsonDocument.Parse(json);
        return doc.RootElement.Clone();
    }
}
