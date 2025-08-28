const User = require("../models/User");
const jwt = require("jsonwebtoken");

// إنشاء توكن
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// تسجيل مستخدم جديد
exports.register = async (req, res) => {
  try {
    const { name, email, password, age, address, phone, user_type } = req.body;

    // التحقق من وجود المستخدم
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ error: "البريد الإلكتروني مستخدم already" });
    }

    // إنشاء المستخدم
    const user = new User({
      name,
      email,
      password,
      age,
      address,
      phone,
      user_type,
    });
    await user.save();

    // إنشاء التوكن
    const token = generateToken(user._id);

    res.status(201).json({
      message: "تم إنشاء الحساب بنجاح",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        user_type: user.user_type,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// تسجيل الدخول
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // البحث عن المستخدم
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "البريد أو كلمة المرور غير صحيحة" });
    }

    // التحقق من كلمة المرور
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: "البريد أو كلمة المرور غير صحيحة" });
    }

    // إنشاء التوكن
    const token = generateToken(user._id);

    res.json({
      message: "تم تسجيل الدخول بنجاح",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        user_type: user.user_type,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
