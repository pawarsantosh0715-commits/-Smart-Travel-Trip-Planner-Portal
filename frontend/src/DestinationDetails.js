
import React from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Star,
  CalendarDays,
  Utensils,
  Hotel,
  ArrowLeft,
  CheckCircle,
  ArrowRight,
  Globe,
  Compass,
} from "lucide-react";



import { destinationData } from "./Destinations";
import "./DestinationDetails.css";

const destinationInfo = {
  bali: {
    bestTime: "April to October",
    duration: "5 Days / 4 Nights",
    description:
      "Bali is a beautiful Indonesian island famous for tropical beaches, green rice terraces, ancient temples and amazing cultural experiences.",
    places: [
      "Ubud Monkey Forest",
      "Kuta Beach",
      "Tanah Lot Temple",
      "Tegallalang Rice Terraces",
      "Uluwatu Temple",
    ],
    food: ["Nasi Goreng", "Mie Goreng", "Satay", "Babi Guling"],
    itinerary: [
      { day: "Day 1", title: "Arrival in Bali", activity: "Airport pickup, hotel check-in and Kuta Beach visit." },
      { day: "Day 2", title: "Explore Ubud", activity: "Visit Monkey Forest and Tegallalang Rice Terraces." },
      { day: "Day 3", title: "Temple Experience", activity: "Explore Tanah Lot and Uluwatu Temple." },
      { day: "Day 4", title: "Beach Adventure", activity: "Enjoy water sports and beautiful beaches." },
      { day: "Day 5", title: "Departure", activity: "Breakfast, shopping and airport transfer." },
    ],
  },

  swiss: {
    bestTime: "June to September",
    duration: "6 Days / 5 Nights",
    description:
      "The Swiss Alps offer breathtaking mountain views, beautiful villages, lakes and unforgettable scenic train journeys.",
    places: ["Matterhorn", "Jungfraujoch", "Lake Geneva", "Interlaken", "Lucerne"],
    food: ["Swiss Fondue", "Raclette", "Rösti", "Swiss Chocolate"],
    itinerary: [
      { day: "Day 1", title: "Arrival in Switzerland", activity: "Hotel check-in and local sightseeing." },
      { day: "Day 2", title: "Explore Interlaken", activity: "Enjoy mountain scenery and beautiful lakes." },
      { day: "Day 3", title: "Jungfraujoch", activity: "Experience the famous mountain excursion." },
      { day: "Day 4", title: "Lucerne", activity: "Visit the Chapel Bridge and Lake Lucerne." },
      { day: "Day 5", title: "Mountain Experience", activity: "Enjoy scenic views and local shopping." },
      { day: "Day 6", title: "Departure", activity: "Breakfast and airport transfer." },
    ],
  },

  paris: {
    bestTime: "April to June, September to October",
    duration: "5 Days / 4 Nights",
    description:
      "Paris is known as the City of Love, featuring iconic architecture, art museums, beautiful streets and French cuisine.",
    places: ["Eiffel Tower", "Louvre Museum", "Notre-Dame", "Arc de Triomphe", "Seine River"],
    food: ["Croissants", "French Onion Soup", "Crêpes", "Macarons"],
    itinerary: [
      { day: "Day 1", title: "Arrival in Paris", activity: "Hotel check-in and evening city walk." },
      { day: "Day 2", title: "Eiffel Tower", activity: "Visit the Eiffel Tower and Seine River." },
      { day: "Day 3", title: "Art and Culture", activity: "Explore the Louvre Museum and Notre-Dame area." },
      { day: "Day 4", title: "Paris Shopping", activity: "Explore famous shopping streets and cafes." },
      { day: "Day 5", title: "Departure", activity: "Breakfast and airport transfer." },
    ],
  },

  maldives: {
    bestTime: "November to April",
    duration: "5 Days / 4 Nights",
    description:
      "The Maldives is a tropical paradise famous for crystal-clear water, white sandy beaches, coral reefs and luxury island resorts.",
    places: ["Male", "Maafushi Island", "Baa Atoll", "Banana Reef", "Hulhumale"],
    food: ["Mas Huni", "Garudhiya", "Fish Curry", "Bis Keemiya"],
    itinerary: [
      { day: "Day 1", title: "Island Arrival", activity: "Speedboat transfer and resort check-in." },
      { day: "Day 2", title: "Beach Relaxation", activity: "Enjoy the beach and island surroundings." },
      { day: "Day 3", title: "Water Adventures", activity: "Snorkelling and marine life exploration." },
      { day: "Day 4", title: "Island Tour", activity: "Explore local island culture and shopping." },
      { day: "Day 5", title: "Departure", activity: "Breakfast and transfer to the airport." },
    ],
  },

  dubai: {
    bestTime: "November to March",
    duration: "4 Days / 3 Nights",
    description:
      "Dubai is a modern destination famous for impressive skyscrapers, desert safaris, shopping malls and luxury experiences.",
    places: ["Burj Khalifa", "Dubai Mall", "Palm Jumeirah", "Dubai Marina", "Desert Safari"],
    food: ["Shawarma", "Al Machboos", "Luqaimat", "Falafel"],
    itinerary: [
      { day: "Day 1", title: "Dubai Arrival", activity: "Airport pickup and hotel check-in." },
      { day: "Day 2", title: "Modern Dubai", activity: "Visit Burj Khalifa and Dubai Mall." },
      { day: "Day 3", title: "Desert Safari", activity: "Experience desert activities and evening entertainment." },
      { day: "Day 4", title: "Departure", activity: "Breakfast and airport transfer." },
    ],
  },

  manali: {
    bestTime: "October to February",
    duration: "4 Days / 3 Nights",
    description:
      "Manali is a beautiful Himalayan hill station famous for snow-covered mountains, valleys, adventure activities and peaceful nature.",
    places: ["Solang Valley", "Hadimba Temple", "Old Manali", "Atal Tunnel", "Rohtang Pass"],
    food: ["Siddu", "Dham", "Trout Fish", "Babru"],
    itinerary: [
      { day: "Day 1", title: "Arrival in Manali", activity: "Hotel check-in and local sightseeing." },
      { day: "Day 2", title: "Solang Valley", activity: "Enjoy mountain views and adventure activities." },
      { day: "Day 3", title: "Local Sightseeing", activity: "Visit Hadimba Temple and Old Manali." },
      { day: "Day 4", title: "Departure", activity: "Breakfast and return journey." },
    ],
  },
};

function DestinationDetails() {
  const { id } = useParams();

  const destination = destinationData.find(
    (item) => item.id === id
  );

  const info = destinationInfo[id];

  if (!destination || !info) {
    return (
      <>
       
        <main className="details-not-found">
          <Compass size={45} />
          <h2>Destination Not Found</h2>
          <p>The destination you're looking for is unavailable.</p>
          <Link to="/destinations">
            <ArrowLeft size={18} />
            Explore Destinations
          </Link>
        </main>
    
      </>
    );
  }

  return (
    <>
     

      <main className="destination-details-page">

        <Link to="/destinations" className="details-back">
          <ArrowLeft size={18} />
          Back to Destinations
        </Link>

        {/* DESTINATION BANNER */}
        <section className="details-banner">
          <div
            className={`details-banner-image ${destination.imageClass}`}
          />

          <div className="details-banner-overlay">
            <span className="details-banner-category">
              {destination.category}
            </span>

            <h1>{destination.name}</h1>

            <p>
              <MapPin size={19} />
              {destination.country}
            </p>
          </div>

          <div className="details-banner-glass">
            <span>STARTING FROM</span>
            <h3>
              ₹{destination.price.toLocaleString("en-IN")}
            </h3>
            <small>Per person</small>
          </div>
        </section>

        {/* OVERVIEW */}
        <section className="details-overview">
          <div className="details-overview-content">
            <span className="details-eyebrow">
              DISCOVER THE WORLD
            </span>

            <h2>Explore {destination.name}</h2>

            <p>{info.description}</p>
          </div>

          <div className="details-rating">
            <Star size={19} fill="currentColor" />
            <strong>{destination.rating || "4.9"} / 5</strong>
          </div>
        </section>

        {/* DESTINATION FACTS */}
        <section className="details-facts">

          <div className="details-fact-card">
            <div className="details-fact-icon">
              <CalendarDays />
            </div>
            <span>Best Time to Visit</span>
            <strong>{info.bestTime}</strong>
          </div>

          <div className="details-fact-card">
            <div className="details-fact-icon">
              <Hotel />
            </div>
            <span>Trip Duration</span>
            <strong>{info.duration}</strong>
          </div>

          <div className="details-fact-card">
            <div className="details-fact-icon">
              <MapPin />
            </div>
            <span>Destination</span>
            <strong>{destination.country}</strong>
          </div>

        </section>

        {/* FAMOUS PLACES */}
        <section className="details-section">
          <span className="details-eyebrow">
            MUST VISIT PLACES
          </span>

          <h2>Famous Places to Explore</h2>

          <p className="details-section-description">
            Discover the most popular attractions and beautiful places.
          </p>

          <div className="details-place-grid">
            {info.places.map((place, index) => (
              <div className="details-place" key={index}>
                <CheckCircle size={19} />
                <span>{place}</span>
              </div>
            ))}
          </div>
        </section>

        {/* FOOD */}
        <section className="details-section">
          <span className="details-eyebrow">
            LOCAL CUISINE
          </span>

          <h2>Famous Food to Try</h2>

          <p className="details-section-description">
            Experience the local flavours and traditional cuisine.
          </p>

          <div className="details-food-grid">
            {info.food.map((food, index) => (
              <div className="details-food" key={index}>
                <Utensils size={20} />
                <strong>{food}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* ITINERARY */}
        <section className="details-section">
          <span className="details-eyebrow">
            YOUR TRAVEL PLAN
          </span>

          <h2>Day-wise Itinerary</h2>

          <p className="details-section-description">
            Take a look at your possible travel experience.
          </p>

          <div className="details-itinerary">
            {info.itinerary.map((item, index) => (
              <article className="itinerary-item" key={index}>
                <div className="itinerary-day">
                  {item.day}
                </div>

                <div className="itinerary-content">
                  <h3>{item.title}</h3>
                  <p>{item.activity}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* BOOKING CTA */}
       {/* BOOKING CTA */}
<section className="details-booking">
  <div className="details-booking-content">
    <span>YOUR NEXT ADVENTURE STARTS HERE</span>

    <h2>
      Ready to Explore {destination.name}?
    </h2>

    <p>
      Starting from ₹
      {destination.price.toLocaleString("en-IN")} per person.
    </p>
  </div>

  <div className="details-booking-buttons">

    <Link
  to={`/booking?destination=${encodeURIComponent(destination.name)}&price=${destination.price}`}
  className="details-book-btn"
>
  Book Your Journey
  <ArrowRight size={19} />
</Link>

    <Link
      to="/packages"
      className="details-package-btn"
    >
      Explore Tour Packages
      <ArrowRight size={19} />
    </Link>

  </div>
</section>

      </main>

     
    </>
  );
}

export default DestinationDetails;
