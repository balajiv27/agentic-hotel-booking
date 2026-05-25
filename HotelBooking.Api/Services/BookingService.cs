using System.Collections.Concurrent;
using HotelBooking.Api.Models;

namespace HotelBooking.Api.Services;

public class BookingService(HotelService hotels)
{
    private readonly ConcurrentDictionary<string, Booking> _bookings = new();

    public Booking? Create(BookingRequest req)
    {
        var hotel = hotels.GetById(req.HotelId);
        if (hotel == null) return null;

        var room = hotel.Rooms.FirstOrDefault(r => r.Id.Equals(req.RoomId, StringComparison.OrdinalIgnoreCase));
        if (room == null) return null;

        var mealOption = room.MealOptions.FirstOrDefault(m => m.Plan.Equals(req.MealPlan, StringComparison.OrdinalIgnoreCase));
        var pricePerNight = mealOption?.PricePerNight ?? room.MealOptions.FirstOrDefault()?.PricePerNight ?? 0;
        var nights = req.CheckOut.DayNumber - req.CheckIn.DayNumber;

        var booking = new Booking
        {
            BookingId = $"BOOK-{Guid.NewGuid().ToString("N")[..8].ToUpper()}",
            Hotel = hotel,
            Room = room,
            MealPlan = req.MealPlan,
            CheckIn = req.CheckIn,
            CheckOut = req.CheckOut,
            GuestName = req.GuestName,
            GuestEmail = req.GuestEmail,
            Guests = req.Guests,
            TotalPrice = pricePerNight * nights,
            CreatedAt = DateTime.UtcNow
        };

        _bookings[booking.BookingId] = booking;
        return booking;
    }

    public Booking? GetById(string bookingId) =>
        _bookings.TryGetValue(bookingId, out var b) ? b : null;

    public bool CheckAvailability(string hotelId, string roomId, DateOnly checkIn, DateOnly checkOut)
    {
        // Simulate: a room is unavailable if already booked for overlapping dates
        var conflicting = _bookings.Values.Any(b =>
            b.Hotel.Id == hotelId &&
            b.Room.Id == roomId &&
            b.CheckIn < checkOut &&
            b.CheckOut > checkIn);
        return !conflicting;
    }

    public IEnumerable<Booking> GetAll() => _bookings.Values;
}
