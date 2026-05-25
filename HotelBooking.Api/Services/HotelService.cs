using System.Text.Json;
using HotelBooking.Api.Models;

namespace HotelBooking.Api.Services;

public class HotelService
{
    private List<Hotel> _hotels = [];

    public void LoadData(string jsonPath)
    {
        var json = File.ReadAllText(jsonPath);
        using var doc = JsonDocument.Parse(json);
        var opts = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
        _hotels = JsonSerializer.Deserialize<HotelsData>(json, opts)?.Hotels ?? [];
    }

    public List<Hotel> Search(string city, DateOnly checkIn, DateOnly checkOut,
        int? minStars = null, decimal? maxPrice = null, string? locality = null)
    {
        return _hotels
            .Where(h => h.City.Equals(city, StringComparison.OrdinalIgnoreCase))
            .Where(h => minStars == null || h.Stars >= minStars)
            .Where(h => maxPrice == null || h.PricePerNight <= maxPrice)
            .Where(h => locality == null || h.Locality.Contains(locality, StringComparison.OrdinalIgnoreCase))
            .ToList();
    }

    public Hotel? GetById(string id) =>
        _hotels.FirstOrDefault(h => h.Id.Equals(id, StringComparison.OrdinalIgnoreCase));

    public List<Hotel> GetAll() => _hotels;

    private class HotelsData
    {
        public List<Hotel> Hotels { get; set; } = [];
    }
}
