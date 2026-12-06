import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SupportWidget from "./components/SupportWidget";
import ScrollProgress from "./components/ScrollProgress";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import RoomDetail from "./pages/RoomDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import CartPage from "./pages/CartPage";
import BookingHistoryPage from "./pages/BookingHistoryPage";
import AdminRoomsPage from "./pages/AdminRoomsPage";
import AdminBookingsPage from "./pages/AdminBookingsPage";
import AdminStatsPage from "./pages/AdminStatsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import "./styles/booking.css";

export default function App() {
  return (
    <div className="sn-app">
      <ScrollProgress />
      <Navbar />
      <div className="sn-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Home />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<CartPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/history"
            element={
              <ProtectedRoute>
                <BookingHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/rooms"
            element={
              <ProtectedRoute role="admin">
                <AdminRoomsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute role="admin">
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/stats"
            element={
              <ProtectedRoute role="admin">
                <AdminStatsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute role="admin">
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
      <SupportWidget />
    </div>
  );
}
