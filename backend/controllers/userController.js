import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"; 

//ham tao token giu trang thai dang nhap cho ng dung
const generateToken = (user) =>
    jwt.sign({id: user._id, role: user.role}, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

//Dang ky (POST /api/users/register)
export const register = async(req, res) => {
    try{
        const {fullName, email, password, phone } = req.body;

        //Xac thuc dau vao
        if (!fullName || !email || !password){
            return res.status(400).json({message: "Vui lòng nhập full name, email, password"});

        }
        if (password.length < 6){
            return res.status(400).json({message: "Mật khẩu tối thiểu 6 kí tự"});
        }
        
        //ktra email
        const existed = await User.findOne({email});
        if (existed) {
            return res.status(409).json({message: "Email đã được sử dụng"});
        }

        //Ma hoa password
        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ fullName, email, password: hashed, phone, });

        res.status(201).json({
            message: "Đăng ký thành công",
            data: {
                user: {_id: user._id, fullName: user.fullName, email: user.email, role: user.role},
            },
            token: generateToken(user),

        });

    } catch (err){
        res.status(500).json({message: err.message});
    }
};

// Dang nhap (POST /api/users/login)
export const login = async (req, res) => {
    try {
        const {email, password} = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Vui lòng nhập email và password"});
        }
        
        //select password do dang bi an
        const user = await User.findOne({email }).select("+password");
        if (!user) {
            return res.status(401).json({message: "Email hoặc mật khẩu không đúng"});

        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(401).json({message: "Email hoặc mật khẩu không đúng"});
        }

        res.json({
            message: "Đăng nhập thành công",
            data: {
                user: { _id: user._id, fullName: user.fullName, email: user.email, role: user.role },
                token: generateToken(user),
            },
            token: generateToken(user),
        });
   
    } catch (err){
        res.status(500).json({message: err.message });
    }

};
//Xem profile(GET /api/users/me)
export const getMe = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }
    res.json({ data: user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//Cap nhat profile(PUT / api/users/me)
export const updateMe = async (req, res) => {
    try {
        const{fullName, phone, password } = req.body;
        const updates = {};

        if (fullName) updates.fullName = fullName;
        if (phone) updates.phone = phone;
        if (password) {
            if (password.length < 6){
                return res.status(400).json({ message: "Mật khẩu tối thiểu 6 kí tự"});
            }
            updates.password = await bcrypt.hash(password, 10);
        }
        //khong cho doi role/email qua API nay
        const user = await User.findByIdAndUpdate(req.user.id, updates, {
            new: true,
            runValidators: true,
        });
        res.json({ message: "Cập nhật thành công", data: user });

    } catch (err){
        res.status(500).json({ message: err.message });
    }
};

// Lay danh sach user-admin (GET /api/users)
export const getUsers = async (req, res) => {
    try {
        const users = (await User.find()).toSorted({ createdAt: -1 });
        res.json({ data: users });
    } catch (err){
        res.status(500).json({ message: err.message });
    }
};

//Lay 1 user theo ID (GET /api/users/:id)
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json ({ message: "Không tìm thấy user cần tìm"});
        res.json ({ data: user });
    } catch (err) {
        res.status(400).json({ message: "ID không hợp lệ"});
    }
};

//Xoa user(DELETE /api/users/:id)
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: "KHông tìm thấy user"});
        res.json({ message: "Đã xóa user"});

    } catch (err){
        res.return(400).json({ message: "ID không hợp lệ"});
    }
};


