const express = require("express");
const router = express.Router();
const db = require("../config/database");
const bcrypt = require("bcrypt");

// تثبيت bcrypt إذا لم يكن مثبتاً:
// npm install bcrypt

// route تسجيل مستخدم جديد
router.post("/register", async (req, res) => {
  console.log("📨 تم استقبال طلب تسجيل:", req.body);

  const { full_name, age, email, phone, address, user_type, password } =
    req.body;

  // التحقق من البيانات المطلوبة
  if (
    !full_name ||
    !age ||
    !email ||
    !phone ||
    !address ||
    !user_type ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: "جميع الحقول مطلوبة",
    });
  }

  try {
    // التحقق من عدم وجود email مكرر
    const checkEmailQuery = "SELECT id FROM users WHERE email = ?";
    db.query(checkEmailQuery, [email], (err, results) => {
      if (err) {
        console.error("❌ خطأ في التحقق من البريد:", err);
        return res.status(500).json({
          success: false,
          message: "خطأ في الخادم",
        });
      }

      if (results.length > 0) {
        return res.status(400).json({
          success: false,
          message: "البريد الإلكتروني مسجل مسبقاً",
        });
      }

      // تشفير كلمة المرور
      bcrypt.hash(password, 10, (hashErr, hashedPassword) => {
        if (hashErr) {
          console.error("❌ خطأ في تشفير كلمة المرور:", hashErr);
          return res.status(500).json({
            success: false,
            message: "خطأ في الخادم",
          });
        }

        // إدخال المستخدم في قاعدة البيانات
        const insertQuery = `
                    INSERT INTO users 
                    (full_name, age, email, phone, address, user_type, password) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `;

        db.query(
          insertQuery,
          [full_name, age, email, phone, address, user_type, hashedPassword],
          (insertErr, result) => {
            if (insertErr) {
              console.error("❌ خطأ في إدخال البيانات:", insertErr);
              return res.status(500).json({
                success: false,
                message: "خطأ في حفظ البيانات",
              });
            }

            console.log("✅ تم حفظ المستخدم بنجاح، ID:", result.insertId);
            res.json({
              success: true,
              message: "تم إنشاء الحساب بنجاح!",
              userId: result.insertId,
            });
          }
        );
      });
    });
  } catch (error) {
    console.error("❌ خطأ غير متوقع:", error);
    res.status(500).json({
      success: false,
      message: "حدث خطأ غير متوقع",
    });
  }
});

// تسجيل الدخول
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "البريد الإلكتروني وكلمة المرور مطلوبان",
    });
  }

  const query = "SELECT * FROM users WHERE email = ?";

  db.query(query, [email], (err, results) => {
    if (err) {
      console.error("❌ خطأ في البحث عن المستخدم:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      });
    }

    const user = results[0];

    // التحقق من كلمة المرور
    bcrypt.compare(password, user.password, (compareErr, isMatch) => {
      if (compareErr) {
        console.error("❌ خطأ في التحقق من كلمة المرور:", compareErr);
        return res.status(500).json({
          success: false,
          message: "خطأ في الخادم",
        });
      }

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
        });
      }

      // إرجاع بيانات المستخدم (بدون كلمة المرور)
      const userData = {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        user_type: user.user_type,
      };

      res.json({
        success: true,
        message: "تم تسجيل الدخول بنجاح",
        user: userData,
        token: "temp-token", // يمكنك استخدام JWT لاحقاً
      });
    });
  });
});

// جلب بيانات مستخدم
router.get("/profile/:id", (req, res) => {
  const userId = req.params.id;

  const query =
    "SELECT id, full_name, age, email, phone, address, user_type FROM users WHERE id = ?";

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error("❌ خطأ في جلب بيانات المستخدم:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "المستخدم غير موجود",
      });
    }

    res.json({
      success: true,
      user: results[0],
    });
  });
});

// تحديث بيانات مستخدم
router.put("/profile/:id", (req, res) => {
  const userId = req.params.id;
  const { full_name, age, phone, address } = req.body;

  // التحقق من البيانات المطلوبة
  if (!full_name || !age || !phone || !address) {
    return res.status(400).json({
      success: false,
      message: "جميع الحقول مطلوبة",
    });
  }

  const query = `
      UPDATE users 
      SET full_name = ?, age = ?, phone = ?, address = ?
      WHERE id = ?
  `;

  db.query(query, [full_name, age, phone, address, userId], (err, result) => {
    if (err) {
      console.error("❌ خطأ في تحديث البيانات:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في تحديث البيانات",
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
      message: "تم تحديث البيانات بنجاح",
    });
  });
});

module.exports = router;
