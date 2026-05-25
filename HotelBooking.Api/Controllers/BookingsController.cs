using Microsoft.AspNetCore.Mvc;
using HotelBooking.Api.Models;
using HotelBooking.Api.Services;

namespace HotelBooking.Api.Controllers;

[ApiController]
[Route("api/bookings")]
public class BookingsController(BookingService bookings) : ControllerBase
{
    [HttpPost]
    public IActionResult Create([FromBody] BookingRequest req)
    {
        var booking = bookings.Create(req);
        if (booking == null) return BadRequest("Hotel or room not found.");
        return Ok(booking);
    }

    [HttpGet("{id}")]
    public IActionResult GetById(string id)
    {
        var booking = bookings.GetById(id);
        return booking == null ? NotFound() : Ok(booking);
    }

    [HttpGet]
    public IActionResult GetAll() => Ok(bookings.GetAll());
}
