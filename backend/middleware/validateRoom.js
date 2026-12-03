import mongoose from "mongoose";

export const ROOM_STATUS = ["available", "unavailable"];

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tên phòng là bắt buộc"],
      trim: true,
      minlength: [2, "Tên phòng tối thiểu 2 ký tự"],
      maxlength: [120, "Tên phòng tối đa 120 ký tự"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    location: {
      type: String,
      required: [true, "Khu vực là bắt buộc"],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: [true, "Giá phòng là bắt buộc"],
      min: [1, "Giá phòng phải lớn hơn 0"],
    },
    maxGuests: {
      type: Number,
      required: [true, "Số khách tối đa là bắt buộc"],
      min: [1, "Số khách tối đa phải từ 1 trở lên"],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ROOM_STATUS,
      default: "available",
    },
    createBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ location: 1, price: 1 });
roomSchema.index({ createBy: 1 });

export default mongoose.model("Room", roomSchema);
