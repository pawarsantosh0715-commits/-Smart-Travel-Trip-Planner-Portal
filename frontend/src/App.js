
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./Navbar";
import Footer from "./Footer";
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import Destinations from "./Destinations";
import Packages from "./Packages";
import Planner from "./Planner";
import ItineraryBuilder from "./ItineraryBuilder";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/itinerary-builder" element={<ItineraryBuilder />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
