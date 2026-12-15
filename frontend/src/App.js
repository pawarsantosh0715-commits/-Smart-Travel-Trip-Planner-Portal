
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Home";
import TourPackages from "./TourPackages";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<TourPackages />} />
        <Route path="/packages" element={<TourPackages />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
