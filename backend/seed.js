import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";
import Room from "./models/Room.js";
import Booking from "./models/Booking.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Đã kết nối MongoDB...");

    await Booking.deleteMany({});
    await Room.deleteMany({});
    await User.deleteMany({});

    const hashedPassword = await bcrypt.hash("123456", 10);
    const users = await User.insertMany([
      {
        fullName: "Admin Homestay",
        email: "admin@homestay.vn",
        phone: "0901234567",
        password: hashedPassword,
        role: "admin",
      },
      {
        fullName: "Nguyễn Ngọc Anh",
        email: "ngocanh@gmail.com",
        phone: "0912345678",
        password: hashedPassword,
        role: "user",
      },
      {
        fullName: "Trần Minh Vũ",
        email: "minhvu@gmail.com",
        phone: "0987654321",
        password: hashedPassword,
        role: "user",
      },
    ]);

    const creatorId = users[0]._id;

    const rooms = await Room.insertMany([
      {
        name: "Nhà Gỗ Đồi Thông",
        price: 850000,
        maxGuests: 2,
        createBy: creatorId,
        location: "Đà Lạt, Lâm Đồng",
        description:
          "Bungalow gỗ ấm cúng nhìn thẳng ra rừng thông, có ban công riêng đón sương sớm.",
        amenities: ["Wi-Fi miễn phí", "Ban công view rừng", "Máy sưởi", "Bếp nhỏ"],
        images: ["https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800"],
        status: "available",
      },
      {
        name: "Studio Sân Vườn Cúc Họa Mi",
        price: 650000,
        maxGuests: 2,
        createBy: creatorId,
        location: "Sóc Sơn, Hà Nội",
        description:
          "Phòng studio thoáng đãng ngay sát khu vườn hoa và khu vực nướng BBQ ngoài trời.",
        amenities: ["Wi-Fi miễn phí", "Sân BBQ", "Điều hòa", "Chỗ đỗ xe"],
        images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800"],
        status: "available",
      },
      {
        name: "Gác Mái Hoàng Hôn",
        price: 950000,
        maxGuests: 4,
        createBy: creatorId,
        location: "Tam Đảo, Vĩnh Phúc",
        description:
          "Căn phòng áp mái cửa kính lớn ngắm toàn cảnh thung lũng và mây trôi buổi chiều.",
        amenities: ["Wi-Fi miễn phí", "Cửa kính toàn cảnh", "Bồn tắm", "Smart TV"],
        images: ["https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800"],
        status: "available",
      },
      {
        name: "Villa Gia Đình Suối Mơ",
        price: 1800000,
        maxGuests: 6,
        createBy: creatorId,
        location: "Ba Vì, Hà Nội",
        description:
          "Căn nguyên căn 2 phòng ngủ kèm phòng khách rộng, phù hợp nhóm bạn hoặc gia đình cuối tuần.",
        amenities: ["Hồ bơi chung", "Bếp đầy đủ dụng cụ", "Khu BBQ riêng", "Loa kéo"],
        images: ["https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800"],
        status: "available",
      },
      {
        name: "Phòng Đôi Phố Cổ Yên Bình",
        price: 550000,
        maxGuests: 2,
        createBy: creatorId,
        location: "Hội An, Quảng Nam",
        description:
          "Phòng mang phong cách Indochine gần phố cổ, có sẵn xe đạp miễn phí dạo quanh.",
        amenities: ["Xe đạp miễn phí", "Điều hòa", "Ban công", "Wi-Fi miễn phí"],
        images: ["https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800"],
        status: "available",
      },
      {
        name: "Lều Glamping Hồ Đồng Đò",
        price: 750000,
        maxGuests: 3,
        createBy: creatorId,
        location: "Sóc Sơn, Hà Nội",
        description:
          "Trải nghiệm cắm trại sang trọng ven hồ với đầy đủ đệm êm, điện và nhà vệ sinh riêng.",
        amenities: ["View hồ", "Chèo SUP", "Đốt lửa trại", "Bữa sáng"],
        images: ["https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800"],
        status: "available",
      },
    ]);

    await Booking.insertMany([
      {
        user: users[1]._id,
        room: rooms[2]._id,
        checkIn: new Date("2026-12-10T14:00:00+07:00"),
        checkOut: new Date("2026-12-12T12:00:00+07:00"),
        guests: 2,
        nights: 2,
        pricePerNight: rooms[2].price,
        totalPrice: 2 * rooms[2].price,
        note: "Nhận phòng buổi chiều",
        status: "confirmed",
      },
      {
        user: users[2]._id,
        room: rooms[0]._id,
        checkIn: new Date("2026-12-18T14:00:00+07:00"),
        checkOut: new Date("2026-12-20T12:00:00+07:00"),
        guests: 2,
        nights: 2,
        pricePerNight: rooms[0].price,
        totalPrice: 2 * rooms[0].price,
        note: "",
        status: "pending",
      },
    ]);

    console.log("Nạp dữ liệu mẫu thành công (3 users, 6 rooms, 2 bookings)!");
    process.exit(0);
  } catch (error) {
    console.error("Lỗi khi nạp dữ liệu mẫu:", error.message);
    process.exit(1);
  }
};

seedDatabase();
