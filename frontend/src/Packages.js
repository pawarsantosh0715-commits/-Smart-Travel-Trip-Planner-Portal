
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, MapPin, Clock, Star, ArrowRight, Users
} from "lucide-react";
import "./Packages.css";

export const packageData = [
  {
    id: 1,
    name: "Bali Tropical Escape",
    location: "Bali, Indonesia",
    duration: "5 Days / 4 Nights",
    price: "₹28,999",
    rating: "4.9",
    category: "International",
    image: "https://t3.ftcdn.net/jpg/02/63/19/78/360_F_263197896_NqmJWfTm7pljAVDfwl1U1gBAm3D08kCM.jpg",
    description: "Experience beautiful beaches, temples and tropical stays.",
    hotel: {
      name: "Bali Garden Resort",
      location: "Kuta, Bali",
      rating: "4 Star",
      room: "Deluxe Double Room",
      image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900",
      checkIn: "2:00 PM",
      checkOut: "11:00 AM",
      facilities: ["Free Wi-Fi", "Swimming Pool", "Air Conditioning", "Restaurant", "Daily Breakfast"]
    },
    itinerary: [
      { day: "Day 1", title: "Arrival in Bali", activity: "Airport pickup, hotel check-in and Kuta Beach visit.", meals: "Dinner" },
      { day: "Day 2", title: "Explore Ubud", activity: "Visit Ubud Monkey Forest and Tegallalang Rice Terraces.", meals: "Breakfast, Lunch" },
      { day: "Day 3", title: "Temple Experience", activity: "Explore Tanah Lot and Uluwatu Temple.", meals: "Breakfast, Dinner" },
      { day: "Day 4", title: "Beach Adventure", activity: "Enjoy beach activities and optional water sports.", meals: "Breakfast" },
      { day: "Day 5", title: "Departure", activity: "Breakfast, hotel checkout and airport transfer.", meals: "Breakfast" }
    ],
    inclusions: ["4 nights hotel accommodation", "Daily breakfast", "Airport transfers", "Local sightseeing"],
    exclusions: ["Airfare", "Personal expenses", "Travel insurance", "Optional water sports"]
  },
  {
    id: 2,
    name: "Swiss Mountain Adventure",
    location: "Switzerland",
    duration: "7 Days / 6 Nights",
    price: "₹79,999",
    rating: "4.9",
    category: "International",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900",
    description: "Discover amazing mountain views and peaceful villages.",
    hotel: {
      name: "Alpine View Hotel",
      location: "Interlaken, Switzerland",
      rating: "4 Star",
      room: "Mountain View Room",
      image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=900",
      checkIn: "3:00 PM",
      checkOut: "11:00 AM",
      facilities: ["Free Wi-Fi", "Mountain View", "Restaurant", "Heating", "Daily Breakfast"]
    },
    itinerary: [
      { day: "Day 1", title: "Arrival in Switzerland", activity: "Airport transfer and hotel check-in.", meals: "Dinner" },
      { day: "Day 2", title: "Explore Interlaken", activity: "Discover Interlaken town and its beautiful lakes.", meals: "Breakfast" },
      { day: "Day 3", title: "Jungfraujoch", activity: "Enjoy a scenic mountain excursion.", meals: "Breakfast, Lunch" },
      { day: "Day 4", title: "Lucerne City Tour", activity: "Visit Chapel Bridge and Lake Lucerne.", meals: "Breakfast" },
      { day: "Day 5", title: "Mountain Experience", activity: "Enjoy mountain scenery and local activities.", meals: "Breakfast" },
      { day: "Day 6", title: "Shopping and Leisure", activity: "Explore local markets and enjoy free time.", meals: "Breakfast, Dinner" },
      { day: "Day 7", title: "Departure", activity: "Breakfast, checkout and airport transfer.", meals: "Breakfast" }
    ],
    inclusions: ["6 nights hotel accommodation", "Daily breakfast", "Airport transfers", "Selected sightseeing"],
    exclusions: ["International flights", "Visa fees", "Personal expenses", "Optional excursions"]
  },
  {
    id: 3,
    name: "Manali Holiday",
    location: "Himachal Pradesh, India",
    duration: "4 Days / 3 Nights",
    price: "₹14,999",
    rating: "4.8",
    category: "Domestic",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    description: "Enjoy mountain scenery, local culture and nature.",
    hotel: {
      name: "Himalayan Retreat",
      location: "Manali, Himachal Pradesh",
      rating: "3 Star",
      room: "Mountain View Room",
      image: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=900",
      checkIn: "12:00 PM",
      checkOut: "11:00 AM",
      facilities: ["Free Wi-Fi", "Mountain View", "Restaurant", "Room Service", "Heating"]
    },
    itinerary: [
      { day: "Day 1", title: "Arrival in Manali", activity: "Hotel check-in and local sightseeing.", meals: "Dinner" },
      { day: "Day 2", title: "Solang Valley", activity: "Enjoy mountain views and adventure activities.", meals: "Breakfast, Dinner" },
      { day: "Day 3", title: "Local Sightseeing", activity: "Visit Hadimba Temple and Old Manali.", meals: "Breakfast, Dinner" },
      { day: "Day 4", title: "Departure", activity: "Breakfast, checkout and return journey.", meals: "Breakfast" }
    ],
    inclusions: ["3 nights hotel accommodation", "Daily breakfast", "Dinner", "Local sightseeing"],
    exclusions: ["Travel to Manali", "Adventure activity charges", "Personal expenses", "Travel insurance"]
  },
  {
    id: 4,
    name: "Dubai City Experience",
    location: "Dubai, UAE",
    duration: "5 Days / 4 Nights",
    price: "₹39,999",
    rating: "4.7",
    category: "International",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900",
    description: "Explore modern architecture and exciting city attractions.",
    hotel: {
      name: "Dubai Grand Stay",
      location: "Dubai, UAE",
      rating: "4 Star",
      room: "Deluxe City View Room",
      image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=900",
      checkIn: "3:00 PM",
      checkOut: "12:00 PM",
      facilities: ["Free Wi-Fi", "Swimming Pool", "Restaurant", "Gym", "Daily Breakfast"]
    },
    itinerary: [
      { day: "Day 1", title: "Dubai Arrival", activity: "Airport pickup and hotel check-in.", meals: "Dinner" },
      { day: "Day 2", title: "Modern Dubai", activity: "Visit Burj Khalifa and Dubai Mall.", meals: "Breakfast" },
      { day: "Day 3", title: "Desert Safari", activity: "Experience desert activities and evening entertainment.", meals: "Breakfast, Dinner" },
      { day: "Day 4", title: "Dubai Marina", activity: "Explore Palm Jumeirah and Dubai Marina.", meals: "Breakfast" },
      { day: "Day 5", title: "Departure", activity: "Breakfast, checkout and airport transfer.", meals: "Breakfast" }
    ],
    inclusions: ["4 nights hotel accommodation", "Daily breakfast", "Airport transfers", "Desert safari"],
    exclusions: ["International flights", "Visa fees", "Personal expenses", "Optional activities"]
  },
  {
    id: 5,
    name: "Kerala Nature Retreat",
    location: "Kerala, India",
    duration: "5 Days / 4 Nights",
    price: "₹18,999",
    rating: "4.8",
    category: "Domestic",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900",
    description: "Relax among green landscapes and peaceful backwaters.",
    hotel: {
      name: "Green Valley Resort",
      location: "Munnar, Kerala",
      rating: "4 Star",
      room: "Valley View Room",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900",
      checkIn: "2:00 PM",
      checkOut: "11:00 AM",
      facilities: ["Free Wi-Fi", "Garden View", "Restaurant", "Room Service", "Breakfast"]
    },
    itinerary: [
      { day: "Day 1", title: "Arrival in Kerala", activity: "Arrival, hotel check-in and local sightseeing.", meals: "Dinner" },
      { day: "Day 2", title: "Munnar Exploration", activity: "Visit tea gardens and scenic viewpoints.", meals: "Breakfast, Dinner" },
      { day: "Day 3", title: "Nature Experience", activity: "Explore waterfalls and nature attractions.", meals: "Breakfast" },
      { day: "Day 4", title: "Backwater Experience", activity: "Enjoy a peaceful backwater cruise.", meals: "Breakfast, Lunch" },
      { day: "Day 5", title: "Departure", activity: "Breakfast, checkout and departure.", meals: "Breakfast" }
    ],
    inclusions: ["4 nights hotel accommodation", "Daily breakfast", "Selected sightseeing", "Backwater experience"],
    exclusions: ["Travel to Kerala", "Personal expenses", "Optional activities", "Travel insurance"]
  },
  {
    id: 6,
    name: "Maldives Luxury Stay",
    location: "Maldives",
    duration: "4 Days / 3 Nights",
    price: "₹49,999",
    rating: "5.0",
    category: "Luxury",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900",
    description: "Enjoy island views and a memorable ocean escape.",
    hotel: {
      name: "Ocean Paradise Resort",
      location: "Maldives",
      rating: "5 Star",
      room: "Beach Villa",
      image: "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=900",
      checkIn: "2:00 PM",
      checkOut: "11:00 AM",
      facilities: ["Private Beach", "Swimming Pool", "Free Wi-Fi", "Restaurant", "Water Activities"]
    },
    itinerary: [
      { day: "Day 1", title: "Island Arrival", activity: "Speedboat transfer and resort check-in.", meals: "Dinner" },
      { day: "Day 2", title: "Beach Relaxation", activity: "Enjoy the beach and resort facilities.", meals: "Breakfast, Lunch" },
      { day: "Day 3", title: "Water Adventures", activity: "Snorkelling and marine life exploration.", meals: "Breakfast, Dinner" },
      { day: "Day 4", title: "Departure", activity: "Breakfast and transfer to the airport.", meals: "Breakfast" }
    ],
    inclusions: ["3 nights resort accommodation", "Daily breakfast", "Speedboat transfers", "Resort facilities"],
    exclusions: ["International flights", "Scuba diving", "Personal expenses", "Travel insurance"]
  }
];

function Packages() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filteredPackages = packageData.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="packages-page">
      <section className="packages-heading">
        <span className="page-eyebrow">TRAVEL YOUR WAY</span>
        <h1>Find Your Perfect <span>Getaway.</span></h1>
        <p>
          Explore handpicked travel packages designed to make
          every journey special.
        </p>

        <div className="packages-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search tour packages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <section className="packages-list-section">
        <div className="packages-top">
          <div>
            <span className="page-eyebrow">HANDPICKED FOR YOU</span>
            <h2>Explore Tour Packages</h2>
          </div>

          <div className="packages-filters">
            {["All", "Domestic", "International", "Luxury"].map((item) => (
              <button
                key={item}
                className={category === item ? "package-filter-active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="packages-grid">
          {filteredPackages.map((item) => (
            <article className="package-card" key={item.id}>
              <div className="package-image">
                <img src={item.image} alt={item.name} />
                <span className="package-badge">{item.category}</span>
                <span className="package-rating">
                  <Star size={14} fill="currentColor" /> {item.rating}
                </span>
              </div>

              <div className="package-content">
                <h3>{item.name}</h3>

                <p className="package-location">
                  <MapPin size={15} /> {item.location}
                </p>

                <p className="package-description">{item.description}</p>

                <div className="package-details">
                  <span><Clock size={15} /> {item.duration}</span>
                  <span><Users size={15} /> Group Tour</span>
                </div>

                <div className="package-bottom">
                  <div>
                    <small>Starting from</small>
                    <strong>{item.price}</strong>
                    <small> / person</small>
                  </div>

                  <Link
                    to={`/package/${item.id}`}
                    className="package-book-btn"
                    aria-label={`View ${item.name} details`}
                  >
                    View Details <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredPackages.length === 0 && (
          <div className="packages-empty">
            <h3>No packages found</h3>
            <p>Try another search or category.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Packages;
