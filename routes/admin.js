const express = require("express");
const router = express.Router();
const db = require("../config/database");

// جلب جميع المستخدمين
router.get("/users", (req, res) => {
  const query = `
        SELECT id, full_name, age, email, phone, address, user_type, created_at 
        FROM users 
        ORDER BY created_at DESC
    `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ خطأ في جلب المستخدمين:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    res.json({
      success: true,
      users: results,
      total: results.length,
    });
  });
});

// حذف مستخدم
router.delete("/users/:id", (req, res) => {
  const userId = req.params.id;

  // منع حذف المستخدم إذا كان لديه آراء
  const checkReviewsQuery =
    "SELECT COUNT(*) as reviewCount FROM reviews WHERE user_id = ?";

  db.query(checkReviewsQuery, [userId], (checkErr, checkResults) => {
    if (checkErr) {
      console.error("❌ خطأ في التحقق من الآراء:", checkErr);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    if (checkResults[0].reviewCount > 0) {
      return res.status(400).json({
        success: false,
        message: "لا يمكن حذف مستخدم لديه آراء مسجلة",
      });
    }

    const deleteQuery = "DELETE FROM users WHERE id = ?";

    db.query(deleteQuery, [userId], (deleteErr, result) => {
      if (deleteErr) {
        console.error("❌ خطأ في حذف المستخدم:", deleteErr);
        return res.status(500).json({
          success: false,
          message: "خطأ في حذف المستخدم",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "المستخدم غير موجود",
        });
      }

      res.json({
        success: true,
        message: "تم حذف المستخدم بنجاح",
      });
    });
  });
});

// تحديث نوع المستخدم
router.put("/users/:id/type", (req, res) => {
  const userId = req.params.id;
  const { user_type } = req.body;

  if (!["customer", "seller"].includes(user_type)) {
    return res.status(400).json({
      success: false,
      message: "نوع المستخدم غير صحيح",
    });
  }

  const query = "UPDATE users SET user_type = ? WHERE id = ?";

  db.query(query, [user_type, userId], (err, result) => {
    if (err) {
      console.error("❌ خطأ في تحديث نوع المستخدم:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في التحديث",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "المستخدم غير موجود",
      });
    }

    res.json({
      success: true,
      message: "تم تحديث نوع المستخدم بنجاح",
    });
  });
});

module.exports = router;
