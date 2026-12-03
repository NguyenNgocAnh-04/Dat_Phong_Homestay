import axiosClient from "./axiosClient";

export const userApi = {
  register: (payload) => axiosClient.post("/users/register", payload),
  login: (payload) => axiosClient.post("/users/login", payload),
  getMe: () => axiosClient.get("/users/me"),
  updateMe: (payload) => axiosClient.put("/users/me", payload),
  getUsers: (params) => axiosClient.get("/users", { params }),
  getUserById: (id) => axiosClient.get(`/users/${id}`),
  deleteUser: (id) => axiosClient.delete(`/users/${id}`),
};
