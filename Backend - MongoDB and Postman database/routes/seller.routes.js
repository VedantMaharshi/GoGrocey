import express from "express";
import {
  checkAuth,
  sellerRegister,
  sellerLogin,
  sellerLogout,
} from "../controllers/seller.controller.js";
import { authSeller } from "../middlewares/authSeller.js";
const router = express.Router();

router.post("/register", sellerRegister);
router.post("/login", sellerLogin);
router.get("/is-auth", authSeller, checkAuth);
router.get("/logout", authSeller, sellerLogout);

export default router;