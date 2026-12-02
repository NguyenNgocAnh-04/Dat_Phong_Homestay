import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
// import các trang của đồng đội: RoomDetail, BookingHistory, AdminDashboard...

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/profile"
            element={<ProtectedRoute><Profile /></ProtectedRoute>}
          />
          {/* <Route path="/bookings" element={<ProtectedRoute><BookingHistory /></ProtectedRoute>} /> */}
          {/* <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} /> */}
        </Routes>
      </main>
    </>
  );
}