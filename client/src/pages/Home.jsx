import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/axios";
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaSearch,
  FaRegClock,
  FaTicketAlt,
  FaShieldAlt,
} from "react-icons/fa";

const Home = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchEvents();
    }, 400); // 400ms debounce
    return () => clearTimeout(timeoutId);
  }, [search]);

  const fetchEvents = async () => {
    try {
      const { data } = await api.get(`/events?search=${search}`);
      setEvents(data);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <div>
        <div></div>
        <div></div>
        <div>
          <span>Welcome to eveennnnttt</span>
          <h1>
            Find Your Next <br />
            <span className="pb-10 font-bold text-blue-800">Unforgettable</span> Experience
          </h1>
          <p>
            Discover the best tech conferences, late-night music festivals, and
            hands-on workshops happening directly in your area. Secure your spot
            today.
          </p>

          <div>
            <FaSearch />
            <input
              type="text"
              placeholder="Search events by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Why Choose Us / Features row */}
      <div>
        <div>
          <div>
            <FaRegClock />
          </div>
          <h3>Fast Booking</h3>
          <p>
            Secure your tickets instantly with our fast streamlined booking
            infrastructure built for speed.
          </p>
        </div>
        <div>
          <div>
            <FaTicketAlt />
          </div>
          <h3>Seamless Access</h3>
          <p>
            Download tickets instantly or manage them right from your personal
            dashboard with easily.
          </p>
        </div>
        <div>
          <div>
            <FaShieldAlt />
          </div>
          <h3>Secure Platform</h3>
          <p>
            All transactions and registrations are bounded by cutting-edge
            security and 2FA OTP tech.
          </p>
        </div>
      </div>

      <div>
        <h2>Upcoming Events</h2>
        <div>{events.length} results found</div>
      </div>

      {loading ? (
        <div>Loading events...</div>
      ) : events.length === 0 ? (
        <div>No events found matching your search.</div>
      ) : (
        <div>
          {events.map((event) => (
            <div key={event._id}>
              <div>
                {event.image ? (
                  <img src={event.image} alt={event.title} />
                ) : (
                  <div>{event.category || "Event"}</div>
                )}
                <div>
                  {event.ticketPrice === 0 ? (
                    <span>FREE</span>
                  ) : (
                    <span>₹{event.ticketPrice}</span>
                  )}
                </div>
              </div>
              <div>
                <div>{event.category}</div>
                <h2>{event.title}</h2>
                <div>
                  <div>
                    <FaCalendarAlt />
                    <span>
                      {new Date(event.date).toLocaleDateString(undefined, {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div>
                    <FaMapMarkerAlt />
                    <span>{event.location}</span>
                  </div>
                </div>
                <div>
                  <div>
                    <div
                      style={{
                        width: `${(event.availableSeats / event.totalSeats) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <p>
                    {event.availableSeats} of {event.totalSeats} seats remaining
                  </p>
                  <Link to={`/events/${event._id}`}>View Details</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer Section */}
      <footer>
        <div>
          <FaTicketAlt />
          <span>Event Lele Lo</span>
        </div>
        <p>
          The simplest, most dynamic way to manage, discover, and host
          world-class events in your local city. Let's make memories together.
        </p>
        <div>
          &copy; {new Date().getFullYear()} Event Lele Lo Platform. All rights
          reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
