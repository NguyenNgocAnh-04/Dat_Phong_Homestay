# Hệ Thống Đặt Phòng Homestay (MERN Stack)

Dự án web Đặt Phòng Homestay xây dựng với **MongoDB, Express, React (Vite), Node.js**, chuẩn hóa kiến trúc, Database Schema (`User`, `Room`, `Booking`), chuẩn JSON response (`{ success, message, data }`) và mã trạng thái HTTP.

## Công nghệ sử dụng
- **Backend**: Node.js (ES Modules), Express 5, Mongoose 9, JWT, bcryptjs, CORS, dotenv
- **Frontend**: React 19, Vite 8, React Router 7, Axios, Zustand, React Context (`AuthContext`)

## Cấu trúc thư mục
- `backend/`: RESTful API server, MongoDB models, middlewares, controllers, routes
- `frontend/`: SPA React/Vite, quản lý Auth bằng Context và giỏ đặt phòng bằng Zustand

## Hướng dẫn cài đặt & chạy cục bộ

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
## Tài khoản admin 
email: anhnn.d25.ptit@gmail.com
Password: HomeStay_2026

Truy cập tại https://dat-phong-home-stay.vercel.app 
