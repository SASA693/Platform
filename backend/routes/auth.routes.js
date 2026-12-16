const router = require("express").Router();

const upload = require("../middleware/upload.middleware");
const authController = require("../controller/auth.controller");

router.post("/register", upload.single("document"), authController.register);
router.post("/login", authController.login);
router.post("/refresh", authController.refreshToken);
router.post("/logout", authController.logout);

module.exports = router;
