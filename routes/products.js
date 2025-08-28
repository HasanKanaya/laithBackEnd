const express = require("express");
const router = express.Router();
const db = require("../config/database");

// جلب المنتجات مع إمكانية التصفية حسب الفئة
router.get("/", (req, res) => {
  const { category } = req.query;

  let query = `
      SELECT p.*, u.full_name as seller_name 
      FROM products p 
      LEFT JOIN users u ON p.seller_id = u.id 
  `;

  let queryParams = [];

  if (category && category !== "all") {
    query += " WHERE p.category = ?";
    queryParams.push(category);
  }

  query += " ORDER BY p.created_at DESC";

  db.query(query, queryParams, (err, results) => {
    if (err) {
      console.error("❌ خطأ في جلب المنتجات:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    res.json({
      success: true,
      products: results,
    });
  });
});
// جلب جميع المنتجات
router.get("/", (req, res) => {
  const query = `
        SELECT p.*, u.full_name as seller_name 
        FROM products p 
        LEFT JOIN users u ON p.seller_id = u.id 
        ORDER BY p.created_at DESC
    `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("❌ خطأ في جلب المنتجات:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    res.json({
      success: true,
      products: results,
    });
  });
});

// جلب منتجات بائع معين
router.get("/seller/:sellerId", (req, res) => {
  const sellerId = req.params.sellerId;

  const query =
    "SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC";

  db.query(query, [sellerId], (err, results) => {
    if (err) {
      console.error("❌ خطأ في جلب منتجات البائع:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    res.json({
      success: true,
      products: results,
    });
  });
});

// جلب منتج بواسطة ID
router.get("/:id", (req, res) => {
  const productId = req.params.id;

  const query = `
        SELECT p.*, u.full_name as seller_name 
        FROM products p 
        LEFT JOIN users u ON p.seller_id = u.id 
        WHERE p.id = ?
    `;

  db.query(query, [productId], (err, results) => {
    if (err) {
      console.error("❌ خطأ في جلب المنتج:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في الخادم",
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "المنتج غير موجود",
      });
    }

    res.json({
      success: true,
      product: results[0],
    });
  });
});

// إضافة منتج جديد
router.post("/add", (req, res) => {
  const {
    seller_id,
    name,
    price,
    discount,
    category,
    image_url,
    stock,
    description,
  } = req.body;

  // التحقق من البيانات المطلوبة
  if (!seller_id || !name || !price || !category || !stock) {
    return res.status(400).json({
      success: false,
      message: "جميع الحقول مطلوبة",
    });
  }

  const query = `
        INSERT INTO products 
        (seller_id, name, price, discount, category, image_url, stock, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

  db.query(
    query,
    [
      seller_id,
      name,
      price,
      discount || 0,
      category,
      image_url,
      stock,
      description || "",
    ],
    (err, result) => {
      if (err) {
        console.error("❌ خطأ في إضافة المنتج:", err);
        return res.status(500).json({
          success: false,
          message: "خطأ في إضافة المنتج",
        });
      }

      res.json({
        success: true,
        message: "تم إضافة المنتج بنجاح",
        productId: result.insertId,
      });
    }
  );
});

// تحديث منتج
router.put("/:id", (req, res) => {
  const productId = req.params.id;
  const { name, price, discount, category, image_url, stock, description } =
    req.body;

  const query = `
        UPDATE products 
        SET name = ?, price = ?, discount = ?, category = ?, 
            image_url = ?, stock = ?, description = ?
        WHERE id = ?
    `;

  db.query(
    query,
    [name, price, discount, category, image_url, stock, description, productId],
    (err, result) => {
      if (err) {
        console.error("❌ خطأ في تحديث المنتج:", err);
        return res.status(500).json({
          success: false,
          message: "خطأ في تحديث المنتج",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "المنتج غير موجود",
        });
      }

      res.json({
        success: true,
        message: "تم تحديث المنتج بنجاح",
      });
    }
  );
});

// حذف منتج
router.delete("/:id", (req, res) => {
  const productId = req.params.id;

  const query = "DELETE FROM products WHERE id = ?";

  db.query(query, [productId], (err, result) => {
    if (err) {
      console.error("❌ خطأ في حذف المنتج:", err);
      return res.status(500).json({
        success: false,
        message: "خطأ في حذف المنتج",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "المنتج غير موجود",
      });
    }

    res.json({
      success: true,
      message: "تم حذف المنتج بنجاح",
    });
  });
});

module.exports = router;
