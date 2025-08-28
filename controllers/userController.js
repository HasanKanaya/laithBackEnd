const User = require("../models/User");

// الحصول على بيانات المستخدم الحالي
exports.getProfile = async (req, res) => {
  try {
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// تحديث بيانات المستخدم
exports.updateProfile = async (req, res) => {
  try {
    const { name, age, address, phone } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, age, address, phone },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      message: "تم تحديث البيانات بنجاح",
      user,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
