const jwt = require("jsonwebtoken");
const User = require("../models/User");

const auth = async (req, res, next) => {
  try {
    // استخراج التوكن من header الطلب
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ error: "ليس لديك صلاحية الدخول" });
    }

    // التحقق من التوكن
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // البحث عن المستخدم
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ error: "المستخدم غير موجود" });
    }

    // إضافة المستخدم للطلب
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: "توكن غير صالح" });
  }
};

module.exports = auth;
