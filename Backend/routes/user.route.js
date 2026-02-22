import express from "express";
import {
  allUsers,
  login,
  logout,
  signup,
} from "../controller/user.controller.js";
import secureRoute from "../middleware/secureRoute.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { signUpSchema, signInSchema } from "../schemas/user.schema.js";

const router = express.Router();

// ✅ Zod validation runs BEFORE the controller — bad data never reaches the DB
router.post("/signup", validateRequest(signUpSchema), signup);
router.post("/login", validateRequest(signInSchema), login);
router.post("/logout", logout);
router.get("/allusers", secureRoute, allUsers);

export default router;
