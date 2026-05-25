namespace HotelBooking.Api.Models;

public class Hotel
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string City { get; set; } = "";
    public string Locality { get; set; } = "";
    public string Address { get; set; } = "";
    public int Stars { get; set; }
    public decimal PricePerNight { get; set; }
    public string Currency { get; set; } = "INR";
    public string Description { get; set; } = "";
    public List<string> Amenities { get; set; } = [];
    public List<string> NearbyLandmarks { get; set; } = [];
    public string ThumbnailUrl { get; set; } = "";
    public List<string> ImageUrls { get; set; } = [];
    public List<Room> Rooms { get; set; } = [];
}

public class Room
{
    public string Id { get; set; } = "";
    public string Type { get; set; } = "";
    public int MaxOccupancy { get; set; }
    public int SizeSqft { get; set; }
    public string BedType { get; set; } = "";
    public List<string> Amenities { get; set; } = [];
    public string ImageUrl { get; set; } = "";
    public List<MealOption> MealOptions { get; set; } = [];
}

public class MealOption
{
    public string Plan { get; set; } = "";
    public string Code { get; set; } = "";
    public decimal PricePerNight { get; set; }
}
