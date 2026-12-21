import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./Navbar";
import Footer from "./Footer";
import DestinationDetails from "./DestinationDetails";
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import Destinations from "./Destinations";
import Packages from "./Packages";
import Planner from "./Planner";
import ItineraryBuilder from "./ItineraryBuilder";
import BookingCheckout from "./BookingCheckout";
import Dashboard from "./Dashboard";
import AdminDashboard from "./AdminDashboard";
import PackageDetails from "./PackageDetails";
<<<<<<< HEAD
import Booking from "./Booking";
import Payment from "./Payment";
=======
import Settings from "./Settings";
>>>>>>> f0c6acccb22ff7b42e08914a0e19f608187212d9

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppLayout() {
  const { pathname } = useLocation();
  const hideChrome =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/admin");

  return (
    <>
      <ScrollToTop />
      {!hideChrome && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/destination/:id" element={<DestinationDetails />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/package/:id" element={<PackageDetails />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/itinerary-builder" element={<ItineraryBuilder />} />
<<<<<<< HEAD
    <Route path="/payment" element={<Payment />} />
=======
        <Route path="/booking" element={<BookingCheckout />} />
        <Route path="/booking/:packageId" element={<BookingCheckout />} />
>>>>>>> f0c6acccb22ff7b42e08914a0e19f608187212d9
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>

      {!hideChrome && <Footer />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
