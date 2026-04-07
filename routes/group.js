import express from "express";
import { createGroup, getGroups, updateGroup, deleteGroup } from "../controllers/group.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

/**
 * @swagger
 * tags: [Groups]
 */
router.post("/", verifyToken, createGroup);
router.get("/", getGroups);
router.put("/:id", verifyToken, updateGroup);
router.delete("/:id", verifyToken, deleteGroup);

export default router;