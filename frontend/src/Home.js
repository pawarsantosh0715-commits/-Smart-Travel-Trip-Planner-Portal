
import React from "react";
import { Link } from "react-router-dom";

import {
  MapPin,
  Clock,
  Star,
  ArrowRight,
  ShieldCheck,
  Wallet,
  Compass,
  Headset
} from "lucide-react";

import "./Home.css";

const destinations = [
  {
    name: "Bali",
    country: "Indonesia",
    price: "₹24,999",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900"
  },
  {
    name: "Paris",
    country: "France",
    price: "₹49,999",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900"
  },
  {
    name: "Switzerland",
    country: "Europe",
    price: "₹59,999",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900"
  },
  {
    name: "Maldives",
    country: "Indian Ocean",
    price: "₹34,999",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900"
  }
];

const packages = [
  {
    name: "Bali Tropical Escape",
    location: "Bali, Indonesia",
    duration: "5 Days / 4 Nights",
    price: "₹24,999",
    rating: "4.9",
    image: "./home/bali.jpg"
  },
  {
    name: "Swiss Mountain Adventure",
    location: "Switzerland",
    duration: "7 Days / 6 Nights",
    price: "₹59,999",
    rating: "4.8",
    image: "./home/swi.jpg"
  },
  {
    name: "Maldives Luxury Stay",
    location: "Maldives",
    duration: "4 Days / 3 Nights",
    price: "₹34,999",
    rating: "5.0",
    image: "./home/mal.jpg"
  }
];

function Home() {
  return (
    <div className="travel-home">

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="hero-label">
            <Compass size={17} />
            EXPLORE THE WORLD
          </span>

          <h1>
            Discover Your
            <span> Next Adventure.</span>
          </h1>

          <p>
            Explore beautiful destinations, discover unforgettable
            experiences and plan your perfect journey with us.
          </p>

          <div className="hero-buttons">
            <Link to="/login" className="primary-btn">
              Explore Destinations <ArrowRight size={18} />
            </Link>

            <Link to="/planner" className="outline-btn">
              Plan My Trip
            </Link>
          </div>

          <div className="hero-trust">
            <div className="trust-avatars">
              <span>👩</span>
              <span>👨</span>
              <span>🧑</span>
            </div>

            <div>
              <strong>10,000+ Happy Travelers</strong>
              <small>Creating memories worldwide</small>
            </div>
          </div>
        </div>
      </section>

      
      {/* DESTINATIONS */}
      <section className="home-section">
        <div className="section-heading">
          <div>
            <span className="section-tag">EXPLORE PLACES</span>
            <h2>Popular Destinations</h2>
            <p>Discover places that make every journey special.</p>
          </div>

          <Link to="/destinations" className="view-link">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className="destination-grid">
          {destinations.map((place) => (
            <Link
              to="/destinations"
              className="destination-card"
              key={place.name}
            >
              <img src={place.image} alt={place.name} />

              <div className="destination-info">
                <span>{place.country}</span>
                <h3>{place.name}</h3>
                <p>Starting from {place.price}</p>
              </div>

              <span className="destination-arrow">
                <ArrowRight size={19} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* PACKAGES */}
      <section className="packages-section">
        <div className="home-section">
          <div className="section-heading">
            <div>
              <span className="section-tag">HANDPICKED FOR YOU</span>
              <h2>Featured Tour Packages</h2>
              <p>Find your next unforgettable holiday experience.</p>
            </div>

            <Link to="/packages" className="view-link">
              View All Packages <ArrowRight size={17} />
            </Link>
          </div>

          <div className="package-grid">
            {packages.map((pkg) => (
              <div className="package-card" key={pkg.name}>
                <div className="package-image">
                  <img src={pkg.image} alt={pkg.name} />

                  <span className="rating-badge">
                    <Star size={14} fill="currentColor" />
                    {pkg.rating}
                  </span>
                </div>

                <div className="package-content">
                  <span className="package-location">
                    <MapPin size={15} />
                    {pkg.location}
                  </span>

                  <h3>{pkg.name}</h3>

                  <div className="package-duration">
                    <Clock size={15} />
                    {pkg.duration}
                  </div>

                  <div className="package-bottom">
                    <div>
                      <small>Starting from</small>
                      <h3>{pkg.price}</h3>
                    </div>

                    <Link to="/packages" className="package-btn">
                      Explore <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRIP PLANNER */}
      <section className="planner-section">
        <div className="planner-content">
          <span className="section-tag">YOUR JOURNEY, YOUR WAY</span>

          <h2>
            Your Dream Trip.
            <br />
            Your Perfect Plan.
          </h2>

          <p>
            Create a personalized travel experience. Choose your
            destination, set your budget and build your own itinerary.
          </p>

          <Link to="/planner" className="primary-btn">
            Start Planning <ArrowRight size={18} />
          </Link>
        </div>

        <div className="planner-image">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1000"
            alt="Beautiful travel landscape"
          />
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="home-section features-section">
        <div className="center-heading">
          <span className="section-tag">WHY TRAVEL WITH US</span>
          <h2>Travel Better With Us</h2>
          <p>Everything you need for a smooth and memorable journey.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon"><ShieldCheck /></span>
            <h3>Safe & Secure</h3>
            <p>Enjoy a reliable and secure travel booking experience.</p>
          </div>

          <div className="feature-card">
            <span className="feature-icon"><Wallet /></span>
            <h3>Best Prices</h3>
            <p>Discover travel packages that suit your budget.</p>
          </div>

          <div className="feature-card">
            <span className="feature-icon"><Compass /></span>
            <h3>Custom Planning</h3>
            <p>Build personalized trips according to your preferences.</p>
          </div>

          <div className="feature-card">
            <span className="feature-icon"><Headset /></span>
            <h3>24/7 Support</h3>
            <p>Get assistance whenever you need help with your journey.</p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonial-section">
        <div className="center-heading">
          <span className="section-tag">TRAVEL STORIES</span>
          <h2>What Travelers Say</h2>
          <p>Experiences and memories shared by our travelers.</p>
        </div>

        <div className="testimonial-grid">
          <div className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "The trip planning experience was simple and enjoyable.
              Everything was organized perfectly."
            </p>
            <h4>Priya Sharma</h4>
            <small>Happy Traveler</small>
          </div>

          <div className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "Beautiful destinations, great packages and a very
              smooth booking experience."
            </p>
            <h4>Rahul Patel</h4>
            <small>Happy Traveler</small>
          </div>

          <div className="testimonial-card">
            <div className="stars">★★★★★</div>
            <p>
              "I loved how easy it was to discover destinations and
              plan my holiday."
            </p>
            <h4>Ananya Mehta</h4>
            <small>Happy Traveler</small>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="newsletter-section">
        <div>
          <span className="section-tag">GET TRAVEL INSPIRATION</span>
          <h2>Explore More. Travel More.</h2>
          <p>Subscribe to receive travel inspiration and special offers.</p>
        </div>

        <form
          className="newsletter-form"
          onSubmit={(e) => {
            e.preventDefault();
            alert("Thank you for subscribing!");
          }}
        >
          <input
            type="email"
            placeholder="Enter your email address"
            required
          />

          <button type="submit">
            Subscribe <ArrowRight size={17} />
          </button>
        </form>
      </section>
          {/* STATISTICS */}
      <section className="stats-section">
        <div className="stat-item">
          <h2>120+</h2>
          <p>Destinations</p>
        </div>

        <div className="stat-item">
          <h2>500+</h2>
          <p>Tour Packages</p>
        </div>

        <div className="stat-item">
          <h2>10K+</h2>
          <p>Happy Travelers</p>
        </div>

        <div className="stat-item">
          <h2>4.9/5</h2>
          <p>Customer Rating</p>
        </div>
      </section>

    </div>
  );
}

export default Home;
