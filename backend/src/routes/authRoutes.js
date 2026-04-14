const { Router } = require("express");
const router = Router();
const { signup, login, forgotPassword, changePassword, resetPassword } = require("../controllers/authController.js");

router.post("/signup", signup);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/change-password", changePassword);
router.post("/reset-password", resetPassword);

module.exports = router;