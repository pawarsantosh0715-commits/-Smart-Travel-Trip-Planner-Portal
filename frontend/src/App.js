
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
        <Route path="/explore" element={<TourPackages />} />
        <Route path="/packages" element={<TourPackages />} />
        <Route path="/itinerary-builder" element={<ItineraryBuilder />} />
        <Route path="/planner" element={<ItineraryBuilder />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
