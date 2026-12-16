
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, ArrowRight, Star } from "lucide-react";
import "./Destinations.css";

const destinationData = [
  {
    id: 1,
    name: "Bali",
    country: "Indonesia",
    category: "Beach",
    rating: "4.9",
    price: "₹25,000",
    image: "/destination/bali.jpg"
  },
  {
    id: 2,
    name: "Swiss Alps",
    country: "Switzerland",
    category: "Mountain",
    rating: "4.9",
    price: "₹65,000",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900"
  },
  {
    id: 3,
    name: "Paris",
    country: "France",
    category: "City",
    rating: "4.8",
    price: "₹55,000",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900"
  },
  {
    id: 4,
    name: "Maldives",
    country: "Maldives",
    category: "Beach",
    rating: "5.0",
    price: "₹45,000",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900"
  },
  {
    id: 5,
    name: "Dubai",
    country: "UAE",
    category: "City",
    rating: "4.7",
    price: "₹35,000",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900"
  },
  {
    id: 6,
    name: "Manali",
    country: "India",
    category: "Mountain",
    rating: "4.8",
    price: "₹12,000",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900"
  }
];

function Destinations() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filteredDestinations = destinationData.filter((destination) => {
    const matchesSearch =
      destination.name.toLowerCase().includes(search.toLowerCase()) ||
      destination.country.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || destination.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="destinations-page">
      <section className="destination-heading">
        <span className="page-eyebrow">DISCOVER NEW PLACES</span>
        <h1>Explore the <span>World.</span></h1>
        <p>
          Find your next favourite destination and create memories
          that last a lifetime.
        </p>

        <div className="destination-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search destinations or countries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <section className="destination-list-section">
        <div className="destination-section-top">
          <div>
            <span className="page-eyebrow">YOUR NEXT ADVENTURE</span>
            <h2>Popular Destinations</h2>
          </div>

          <div className="destination-filters">
            {["All", "Beach", "Mountain", "City"].map((item) => (
              <button
                key={item}
                className={category === item ? "filter-active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="destination-grid">
          {filteredDestinations.map((destination) => (
            <article className="destination-card" key={destination.id}>
              <div className="destination-image">
                <img src={destination.image} alt={destination.name} />
                <span className="destination-category">
                  {destination.category}
                </span>
              </div>

              <div className="destination-info">
                <div className="destination-title-row">
                  <div>
                    <h3>{destination.name}</h3>
                    <p><MapPin size={14} /> {destination.country}</p>
                  </div>
                  <span className="destination-rating">
                    <Star size={15} fill="currentColor" />
                    {destination.rating}
                  </span>
                </div>

                <div className="destination-card-bottom">
                  <div>
                    <small>Starting from</small>
                    <strong>{destination.price}</strong>
                  </div>
                  <Link to="/packages" className="destination-arrow">
                    <ArrowRight size={19} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredDestinations.length === 0 && (
          <div className="destination-empty">
            <h3>No destinations found</h3>
            <p>Try searching another place or category.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Destinations;
