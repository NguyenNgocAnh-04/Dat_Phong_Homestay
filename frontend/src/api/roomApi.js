import axiosClient from "./axiosClient";

const cleanParams = (params = {}) => {
  const out = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      out[key] = value;
    }
  });
  return out;
};

export const roomApi = {
  getRooms: (params) => axiosClient.get("/rooms", { params: cleanParams(params) }),
  getAdminRooms: (params) =>
    axiosClient.get("/rooms/admin", { params: cleanParams(params) }),
  getAreas: () => axiosClient.get("/rooms/areas"),
  getRoom: (id) => axiosClient.get(`/rooms/${id}`),
  getBookedDates: (id) => axiosClient.get(`/rooms/${id}/booked-dates`),
  createRoom: (payload) => axiosClient.post("/rooms", payload),
  updateRoom: (id, payload) => axiosClient.put(`/rooms/${id}`, payload),
  deleteRoom: (id) => axiosClient.delete(`/rooms/${id}`),
};
