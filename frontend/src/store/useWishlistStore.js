import { create } from "zustand";
import { persist } from "zustand/middleware";

const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],

      has: (roomId) => get().items.some((item) => item._id === roomId),

      toggle: (room) => {
        if (!room || !room._id) return false;
        const exists = get().items.some((item) => item._id === room._id);
        if (exists) {
          set({ items: get().items.filter((item) => item._id !== room._id) });
          return false;
        }
        const snapshot = {
          _id: room._id,
          name: room.name,
          location: room.location,
          price: room.price,
          maxGuests: room.maxGuests,
          amenities: room.amenities || [],
          images: room.images || [],
          status: room.status || "available",
        };
        set({ items: [snapshot, ...get().items] });
        return true;
      },

      remove: (roomId) =>
        set({ items: get().items.filter((item) => item._id !== roomId) }),

      clear: () => set({ items: [] }),
    }),
    {
      name: "homestay-wishlist",
    }
  )
);

export default useWishlistStore;
