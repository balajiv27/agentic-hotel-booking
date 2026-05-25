namespace HotelBooking.Api.Models;

public class Booking
{
    public string BookingId { get; set; } = "";
    public Hotel Hotel { get; set; } = null!;
    public Room Room { get; set; } = null!;
    public string MealPlan { get; set; } = "";
    public DateOnly CheckIn { get; set; }
    public DateOnly CheckOut { get; set; }
    public string GuestName { get; set; } = "";
    public string GuestEmail { get; set; } = "";
    public int Guests { get; set; }
    public decimal TotalPrice { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class BookingRequest
{
    public string HotelId { get; set; } = "";
    public string RoomId { get; set; } = "";
    public string MealPlan { get; set; } = "";
    public DateOnly CheckIn { get; set; }
    public DateOnly CheckOut { get; set; }
    public string GuestName { get; set; } = "";
    public string GuestEmail { get; set; } = "";
    public int Guests { get; set; } = 1;
}
