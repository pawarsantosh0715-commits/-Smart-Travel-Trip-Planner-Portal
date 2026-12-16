
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import Destination from "./Destinations";
import TourPackages from "./TourPackages";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/destinations" element={<Destination />} />
        <Route path="/packages" element={<TourPackages />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
