
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import Destination from "./Destinations";
import TourPackages from "./TourPackages";
import ItineraryBuilder from "./ItineraryBuilder";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/destinations" element={<Destination />} />
        <Route path="/explore" element={<TourPackages />} />
        <Route path="/packages" element={<TourPackages />} />
        <Route path="/itinerary-builder" element={<ItineraryBuilder />} />
        <Route path="/planner" element={<ItineraryBuilder />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/signup" element={<Register />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
