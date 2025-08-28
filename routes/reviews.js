const express = require("express");
const router = express.Router();
const db = require("../config/database");

// الحصول على جميع الآراء
router.get("/", (req, res) => {
  const query = `
    SELECT r.*, u.full_name, u.email 
    FROM reviews r 
    LEFT JOIN users u ON r.user_id = u.id 
    ORDER BY r.created_at DESC
`;

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ خطأ في جلب الآراء:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    res.json({
      success: true,
      reviews: results,
    });
  });
});

// إضافة رأي جديد
router.post("/add", (req, res) => {
  console.log("📨 تم استقبال طلب إضافة رأي:", req.body);

  const { user_id, rating, comment } = req.body;

  // التحقق من البيانات المطلوبة
  if (!rating || !comment) {
    return res.status(400).json({
      success: false,
      message: "التقييم والتعليق مطلوبان",
    });
  }

  // التحقق من أن التقييم بين 1 و 5
  if (rating < 1 || rating > 5) {
    return res.status(400).json({
      success: false,
      message: "التقييم يجب أن يكون بين 1 و 5",
    });
  }

  const query = `
        INSERT INTO reviews (user_id, rating, comment) 
        VALUES (?, ?, ?)
    `;

  db.query(query, [user_id || null, rating, comment], (err, result) => {
    if (err) {
      console.error("❌ خطأ في إضافة الرأي:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في حفظ الرأي",
      });
    }

    console.log("✅ تم إضافة الرأي بنجاح، ID:", result.insertId);
    res.json({
      success: true,
      message: "تم نشر رأيك بنجاح!",
      reviewId: result.insertId,
    });
  });
});

module.exports = router;
