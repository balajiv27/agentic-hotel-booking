using System.Text.Json;
using System.Text.RegularExpressions;
using HotelBooking.Api.AI;
using HotelBooking.Api.Models;

namespace HotelBooking.Api.Services;

public class ToolExecutor(HotelService hotels, BookingService bookings)
{
    private static readonly JsonSerializerOptions _opts = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

    public Task<string> ExecuteAsync(ToolUse tool)
    {
        try
        {
            var result = tool.Name switch
            {
                "search_hotels" => SearchHotels(tool.Input),
                "get_hotel_details" => GetHotelDetails(tool.Input),
                "check_availability" => CheckAvailability(tool.Input),
                "book_hotel" => BookHotel(tool.Input),
                "parse_travel_document" => ParseTravelDocument(tool.Input),
                _ => $"{{\"error\": \"Unknown tool: {tool.Name}\"}}"
            };
            return Task.FromResult(result);
        }
        catch (Exception ex)
        {
            return Task.FromResult(JsonSerializer.Serialize(new { error = ex.Message }));
        }
    }

    private string SearchHotels(JsonElement input)
    {
        var city = input.GetProperty("city").GetString() ?? "";
        var checkIn = DateOnly.Parse(input.GetProperty("check_in").GetString() ?? "");
        var checkOut = DateOnly.Parse(input.GetProperty("check_out").GetString() ?? "");
        int? minStars = input.TryGetProperty("min_stars", out var s) ? s.GetInt32() : null;
        decimal? maxPrice = input.TryGetProperty("max_price", out var p) ? p.GetDecimal() : null;
        string? locality = input.TryGetProperty("locality", out var l) ? l.GetString() : null;

        var results = hotels.Search(city, checkIn, checkOut, minStars, maxPrice, locality);
        return JsonSerializer.Serialize(new
        {
            count = results.Count,
            hotels = results.Select(h => new
            {
                h.Id, h.Name, h.City, h.Locality, h.Stars, h.PricePerNight, h.Currency,
                h.Amenities, h.Description,
                roomTypes = h.Rooms.Select(r => new { r.Id, r.Type, r.MaxOccupancy, r.BedType, lowestPrice = r.MealOptions.Min(m => m.PricePerNight) })
            })
        }, _opts);
    }

    private string GetHotelDetails(JsonElement input)
    {
        var id = input.GetProperty("hotel_id").GetString() ?? "";
        var hotel = hotels.GetById(id);
        if (hotel == null) return JsonSerializer.Serialize(new { error = $"Hotel {id} not found" });
        return JsonSerializer.Serialize(hotel, _opts);
    }

    private string CheckAvailability(JsonElement input)
    {
        var hotelId = input.GetProperty("hotel_id").GetString() ?? "";
        var roomId = input.GetProperty("room_id").GetString() ?? "";
        var checkIn = DateOnly.Parse(input.GetProperty("check_in").GetString() ?? "");
        var checkOut = DateOnly.Parse(input.GetProperty("check_out").GetString() ?? "");

        var available = bookings.CheckAvailability(hotelId, roomId, checkIn, checkOut);
        return JsonSerializer.Serialize(new { hotelId, roomId, checkIn, checkOut, available });
    }

    private string BookHotel(JsonElement input)
    {
        var req = new BookingRequest
        {
            HotelId = input.GetProperty("hotel_id").GetString() ?? "",
            RoomId = input.GetProperty("room_id").GetString() ?? "",
            MealPlan = input.GetProperty("meal_plan").GetString() ?? "RoomOnly",
            CheckIn = DateOnly.Parse(input.GetProperty("check_in").GetString() ?? ""),
            CheckOut = DateOnly.Parse(input.GetProperty("check_out").GetString() ?? ""),
            GuestName = input.GetProperty("guest_name").GetString() ?? "",
            GuestEmail = input.TryGetProperty("guest_email", out var e) ? e.GetString() ?? "" : "",
            Guests = input.TryGetProperty("guests", out var g) ? g.GetInt32() : 1
        };

        var booking = bookings.Create(req);
        if (booking == null) return JsonSerializer.Serialize(new { error = "Booking failed — hotel or room not found" });

        return JsonSerializer.Serialize(new
        {
            booking.BookingId,
            hotelName = booking.Hotel.Name,
            roomType = booking.Room.Type,
            booking.MealPlan,
            checkIn = booking.CheckIn.ToString("yyyy-MM-dd"),
            checkOut = booking.CheckOut.ToString("yyyy-MM-dd"),
            booking.GuestName,
            booking.Guests,
            totalPrice = booking.TotalPrice,
            currency = booking.Hotel.Currency,
            message = $"Booking confirmed! Your reference is {booking.BookingId}"
        }, _opts);
    }

    private static string ParseTravelDocument(JsonElement input)
    {
        var text = input.GetProperty("raw_text").GetString() ?? "";
        var upper = text.ToUpperInvariant();

        // Detect city
        string? city = null;
        if (upper.Contains("CHENNAI") || upper.Contains("MADRAS") || upper.Contains("MAA"))
            city = "Chennai";
        else if (upper.Contains("BANGALORE") || upper.Contains("BENGALURU") || upper.Contains("BLR"))
            city = "Bangalore";
        else if (upper.Contains("MUMBAI") || upper.Contains("BOMBAY") || upper.Contains("BOM"))
            city = "Mumbai";

        // Extract dates (common formats: DD Mon YYYY, YYYY-MM-DD, DD/MM/YYYY)
        var dates = new List<string>();
        var patterns = new[]
        {
            @"\b(\d{4}-\d{2}-\d{2})\b",
            @"\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})\b",
            @"\b(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b",
            @"\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}[,\s]+\d{4})\b"
        };
        foreach (var pat in patterns)
        {
            foreach (Match m in Regex.Matches(text, pat, RegexOptions.IgnoreCase))
                if (!dates.Contains(m.Value)) dates.Add(m.Value);
        }

        // Detect event type
        string? eventType = null;
        if (upper.Contains("IPL") || upper.Contains("CRICKET") || upper.Contains("T20") || upper.Contains("CHEPAUK") || upper.Contains("WANKHEDE") || upper.Contains("CHINNASWAMY"))
            eventType = "Cricket Match";
        else if (upper.Contains("CONCERT") || upper.Contains("FESTIVAL") || upper.Contains("SHOW"))
            eventType = "Concert/Event";
        else if (upper.Contains("FLIGHT") || upper.Contains("PNR") || upper.Contains("BOARDING") || upper.Contains("AIRLINE"))
            eventType = "Flight";
        else if (upper.Contains("TRAIN") || upper.Contains("PNR") || upper.Contains("RAILWAY") || upper.Contains("IRCTC"))
            eventType = "Train";
        else if (upper.Contains("CONFERENCE") || upper.Contains("SUMMIT") || upper.Contains("SEMINAR"))
            eventType = "Conference";

        return JsonSerializer.Serialize(new
        {
            detectedCity = city,
            extractedDates = dates,
            eventType,
            summary = city != null
                ? $"Detected destination: {city}. Found {dates.Count} date(s). Event: {eventType ?? "unknown"}."
                : "Could not detect a supported city (Chennai, Bangalore, Mumbai) from the document."
        }, _opts);
    }
}
