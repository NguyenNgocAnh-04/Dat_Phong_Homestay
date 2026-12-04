import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import CartPage from "./pages/CartPage";
import BookingHistoryPage from "./pages/BookingHistoryPage";
import AdminBookingsPage from "./pages/AdminBookingsPage";
import AdminStatsPage from "./pages/AdminStatsPage";
import "./styles/booking.css";

function BookingBranchHome() {
  return (
    <main className="page">
      <section className="hero">
        <h1>Homestay Booking</h1>
        <p>Phân hệ đặt phòng, giỏ tạm, lịch sử đặt phòng và thống kê doanh thu.</p>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<BookingBranchHome />} />
          <Route path="/cart" element={<CartPage />} />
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}
