
import React from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, MapPin, Star, Clock, CalendarDays,
  Hotel, Utensils, CheckCircle, XCircle, Wifi, Users
} from "lucide-react";

import Navbar from "./Navbar";
import Footer from "./Footer";
import { packageData } from "./Packages";
import "./PakageDetails.css";

function PackageDetails() {
  const { id } = useParams();

  const pkg = packageData.find(
    (item) => item.id === Number(id)
  );

  if (!pkg) {
    return (
      <>
        <Navbar />
        <div className="package-not-found">
          <h2>Package Not Found</h2>
          <p>This package is not available.</p>
          <Link to="/packages">Explore Packages</Link>
        </div>
        
      </>
    );
  }

  return (
    <>
    

      <main className="package-details-page">

        <Link to="/packages" className="package-back">
          <ArrowLeft size={18} /> Back to Packages
        </Link>

        {/* HERO SECTION */}
        <section className="package-details-hero">
          <img src={pkg.image} alt={pkg.name} />

          <div className="package-hero-overlay">
            <span>{pkg.category} Package</span>
            <h1>{pkg.name}</h1>

            <p>
              <MapPin size={18} />
              {pkg.location}
            </p>

            <div className="package-hero-meta">
              <span>
                <Star size={16} fill="currentColor" />
                {pkg.rating} Rating
              </span>

              <span>
                <CalendarDays size={16} />
                {pkg.duration}
              </span>
            </div>
          </div>
        </section>

        {/* OVERVIEW */}
        <section className="package-overview">
          <div>
            <span className="package-eyebrow">PACKAGE OVERVIEW</span>
            <h2>{pkg.name}</h2>
            <p>{pkg.description}</p>
          </div>

          <div className="package-price-card">
            <small>Starting from</small>
            <h2>{pkg.price}</h2>
            <span>Per person</span>

            <Link
  to={`/booking?destination=${encodeURIComponent(pkg.destination)}&package=${encodeURIComponent(pkg.title)}&price=${pkg.pricePerPerson}`}
  className="details-book-btn"
>
  Book This package
  <ArrowRight size={19} />
</Link>
          </div>
        </section>

        {/* QUICK DETAILS */}
        <section className="package-facts">
          <div>
            <CalendarDays />
            <span>Duration</span>
            <strong>{pkg.duration}</strong>
          </div>

          <div>
            <Hotel />
            <span>Hotel Stay</span>
            <strong>{pkg.itinerary.length - 1} Nights</strong>
          </div>

          <div>
            <Users />
            <span>Tour Type</span>
            <strong>{pkg.category}</strong>
          </div>

          <div>
            <Star />
            <span>Rating</span>
            <strong>{pkg.rating} / 5</strong>
          </div>
        </section>

        {/* HOTEL DETAILS */}
        <section className="package-detail-section">
          <span className="package-eyebrow">COMFORTABLE ACCOMMODATION</span>
          <h2>Hotel Details</h2>

          <div className="package-hotel-card">
            <div className="package-hotel-image">
              <img src={pkg.hotel.image} alt={pkg.hotel.name} />
            </div>

            <div className="package-hotel-content">
              <span className="hotel-rating">
                <Star size={16} fill="currentColor" />
                {pkg.hotel.rating}
              </span>

              <h3>{pkg.hotel.name}</h3>

              <p>
                <MapPin size={16} />
                {pkg.hotel.location}
              </p>

              <p>
                <Hotel size={16} />
                Room: {pkg.hotel.room}
              </p>

              <div className="hotel-time-details">
                <div>
                  <Clock size={16} />
                  <span>Check-in</span>
                  <strong>{pkg.hotel.checkIn}</strong>
                </div>

                <div>
                  <Clock size={16} />
                  <span>Check-out</span>
                  <strong>{pkg.hotel.checkOut}</strong>
                </div>
              </div>

              <h4>Hotel Facilities</h4>

              <div className="hotel-facilities">
                {pkg.hotel.facilities.map((facility, index) => (
                  <span key={index}>
                    <Wifi size={15} />
                    {facility}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ITINERARY */}
        <section className="package-detail-section">
          <span className="package-eyebrow">YOUR JOURNEY</span>
          <h2>Day-wise Travel Itinerary</h2>

          <div className="package-itinerary">
            {pkg.itinerary.map((day, index) => (
              <article className="package-day" key={index}>
                <div className="package-day-number">
                  {day.day}
                </div>

                <div className="package-day-content">
                  <h3>{day.title}</h3>
                  <p>{day.activity}</p>

                  <div className="package-day-info">
                    <span>
                      <Utensils size={16} />
                      Meals: {day.meals}
                    </span>

                    {index !== pkg.itinerary.length - 1 && (
                      <span>
                        <Hotel size={16} />
                        Stay: {pkg.hotel.name}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* INCLUSIONS AND EXCLUSIONS */}
        <section className="package-detail-section">
          <span className="package-eyebrow">PACKAGE INFORMATION</span>
          <h2>Inclusions & Exclusions</h2>

          <div className="package-inclusion-grid">
            <div className="package-inclusion">
              <h3>
                <CheckCircle size={21} />
                What's Included
              </h3>

              {pkg.inclusions.map((item, index) => (
                <p key={index}>
                  <CheckCircle size={17} />
                  {item}
                </p>
              ))}
            </div>

            <div className="package-exclusion">
              <h3>
                <XCircle size={21} />
                What's Not Included
              </h3>

              {pkg.exclusions.map((item, index) => (
                <p key={index}>
                  <XCircle size={17} />
                  {item}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* BOOKING BANNER */}
        <section className="package-booking-banner">
          <div>
            <span>YOUR NEXT ADVENTURE STARTS HERE</span>
            <h2>Ready to Explore {pkg.location}?</h2>
            <p>
              Enjoy {pkg.duration} with comfortable accommodation
              and unforgettable experiences.
            </p>
            <strong>{pkg.price} / person</strong>
          </div>

          <Link
            to={`/booking?packageId=${pkg.id}`}
            className="package-final-book-btn"
          >
            Book Your Trip <ArrowRight size={18} />
          </Link>
        </section>

      </main>

      
    </>
  );
}

export default PackageDetails;
