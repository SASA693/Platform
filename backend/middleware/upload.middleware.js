const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const allowed = [".jpg", ".jpeg", ".png", ".pdf"];
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) =>
    cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase())
});

module.exports = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()))
});
