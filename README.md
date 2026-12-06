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

### Danh sách và vai trò của thành viên nhóm
## 1. Nguyễn Ngọc Ánh - B25DCCC274 (Trưởng nhóm):
 	- Chức năng: Người dùng, đăng nhập/đăng ký, phân quyền, thiết kế Database; nâng cao: JWT, deploy. 
- Frontend: Trang đăng nhập, đăng ký, hồ sơ cá nhân, quản lý người dùng (admin), AuthContext, ProtectedRoute. 
- Backend: Khung server, xử lý lỗi, Model User, /api/users (register, login, profile, quản trị user); nâng cao: JWT, bcryptjs. 	
- Viết báo cáo.
	
## 2. Phạm Khánh Duy - B25DCCC052:
 	- Chức năng: Quản lý phòng (admin), Hiển thị & Tìm kiếm phòng; phối hợp thiết kế Database.
- Frontend: Trang chủ/Danh sách phòng, Chi tiết phòng, Trang quản trị (thêm, sửa, xóa phòng), bộ lọc, phân trang. 	
- Backend: Model Room, /api/rooms (CRUD, kiểm tra dữ liệu, lọc, phân trang, tìm kiếm).
- Làm slide 

## 3. Lê Hoài Vũ - B25DCCC271:
 	- Chức năng: Đặt phòng, lịch sử đặt phòng, quản lý đơn (admin) & thống kê; phối hợp thiết kế Database. 	
- Frontend: Chọn thời gian/đặt phòng, giỏ đặt tạm (Zustand), lịch sử đặt phòng, Trang duyệt đơn & thống kê doanh thu (admin). 
- Backend: Model Booking, /api/bookings (tạo, xem, duyệt/hủy, chặn đặt trùng giờ); API thống kê doanh thu. 

