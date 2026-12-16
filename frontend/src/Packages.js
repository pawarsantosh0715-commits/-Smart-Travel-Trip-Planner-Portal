
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search, MapPin, Clock, Star, ArrowRight, Users
} from "lucide-react";
import "./Packages.css";

const packageData = [
  {
    id: 1,
    name: "Bali Tropical Escape",
    location: "Bali, Indonesia",
    duration: "5 Days / 4 Nights",
    price: "₹28,999",
    rating: "4.9",
    category: "International",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900",
    description: "Experience beautiful beaches, temples and tropical stays."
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
    description: "Discover amazing mountain views and peaceful villages."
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
    description: "Enjoy mountain scenery, local culture and nature."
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
    description: "Explore modern architecture and exciting city attractions."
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
    description: "Relax among green landscapes and peaceful backwaters."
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
    description: "Enjoy island views and a memorable ocean escape."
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
                    to={`/booking?packageId=${item.id}`}
                    className="package-book-btn"
                  >
                    Book Now <ArrowRight size={16} />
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
