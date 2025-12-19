import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { getUsers, createUser, updateUser, deleteUser } from "../controllers/users.controller.js";

const router = Router();

router.get("/users", authenticate, requireAdmin, getUsers);
router.post("/users", authenticate, requireAdmin, createUser);
router.put("/users/:id", authenticate, requireAdmin, updateUser);
router.delete("/users/:id", authenticate, requireAdmin, deleteUser);

export default router;
