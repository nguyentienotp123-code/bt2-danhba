import express from "express";
import { verifyToken } from "../middleware/verifyToken.js";
import {
  createContact,
  getContacts,
  updateContact,
  deleteContact,
  getContactsByUser,
  getContactsByGroup,
  searchByName,
  getFavoriteContacts,
  sortByName,
  getByCompany,
  filterHN_CongViec,
  contactsWithGroupName,
  countByCity,
  top3Groups,
  duplicatePhones,
  noInteraction,
  avgInteractions,
  contactsByMonth,
  exportContactsToCSV,
  importContactsFromCSV,
  upload   // middleware upload file
} from "../controllers/contact.js";

const router = express.Router();

// ==================== CRUD ====================
router.post("/", verifyToken, createContact);
router.get("/", verifyToken, getContacts);
router.put("/:id", verifyToken, updateContact);
router.delete("/:id", verifyToken, deleteContact);

// ==================== TRUY VẤN BÀI TẬP ====================
router.get("/user/:userId", verifyToken, getContactsByUser);
router.get("/group/:groupId", verifyToken, getContactsByGroup);
router.get("/search", verifyToken, searchByName);
router.get("/favorite", verifyToken, getFavoriteContacts);
router.get("/sort/name", verifyToken, sortByName);
router.get("/company", verifyToken, getByCompany);
router.get("/filter/hanoi", verifyToken, filterHN_CongViec);
router.get("/with-group", verifyToken, contactsWithGroupName);
router.get("/stats/city", verifyToken, countByCity);
router.get("/stats/top-groups", verifyToken, top3Groups);
router.get("/stats/duplicate-phone", verifyToken, duplicatePhones);
router.get("/no-interaction", verifyToken, noInteraction);
router.get("/stats/avg-interaction", verifyToken, avgInteractions);
router.get("/stats/by-month", verifyToken, contactsByMonth);

// ==================== IMPORT & EXPORT CSV (ĐIỂM CỘNG) ====================
/**
 * @swagger
 * /api/contacts/export:
 *   get:
 *     summary: Export toàn bộ danh bạ ra file CSV
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tải về file CSV
 */
router.get("/export", verifyToken, exportContactsToCSV);

/**
 * @swagger
 * /api/contacts/import:
 *   post:
 *     summary: Import danh bạ từ file CSV
 *     tags: [Contacts]
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Import thành công
 */
router.post("/import", verifyToken, upload.single("file"), importContactsFromCSV);

export default router;