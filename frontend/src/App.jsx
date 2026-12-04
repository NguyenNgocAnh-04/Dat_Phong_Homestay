import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import RoomDetail from "./pages/RoomDetail";
import AdminRoomsPage from "./pages/AdminRoomsPage";

export default function App() {
  return (
    <>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Home />} />
          <Route path="/rooms/:id" element={<RoomDetail />} />
          <Route
            path="/admin/rooms"
            element={
              <ProtectedRoute role="admin">
                <AdminRoomsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}
