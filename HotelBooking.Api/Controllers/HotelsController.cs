using Microsoft.AspNetCore.Mvc;
using HotelBooking.Api.Services;

namespace HotelBooking.Api.Controllers;

[ApiController]
[Route("api/hotels")]
public class HotelsController(HotelService hotels) : ControllerBase
{
    [HttpGet("search")]
    public IActionResult Search(
        [FromQuery] string city,
        [FromQuery] string checkIn,
        [FromQuery] string checkOut,
        [FromQuery] int? minStars,
        [FromQuery] decimal? maxPrice,
        [FromQuery] string? locality)
    {
        if (!DateOnly.TryParse(checkIn, out var ci) || !DateOnly.TryParse(checkOut, out var co))
            return BadRequest("Invalid date format. Use YYYY-MM-DD.");

        var results = hotels.Search(city, ci, co, minStars, maxPrice, locality);
        return Ok(results);
    }

    [HttpGet("{id}")]
    public IActionResult GetById(string id)
    {
        var hotel = hotels.GetById(id);
        return hotel == null ? NotFound() : Ok(hotel);
    }

    [HttpGet]
    public IActionResult GetAll() => Ok(hotels.GetAll());
}
