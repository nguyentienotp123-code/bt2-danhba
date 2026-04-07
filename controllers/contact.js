import Contact from "../models/Contact.js";
import multer from "multer";
import csv from "csv-parser";
import { Parser } from "json2csv";
import fs from "fs";

// Cấu hình upload file CSV
const upload = multer({ dest: "uploads/" });

// ==================== CRUD ====================
export const createContact = async (req, res) => {
  const contact = await Contact.create({ ...req.body, ownerId: req.user.id });
  res.json(contact);
};

export const getContacts = async (req, res) => {
  const { keyword, city, company, groupId } = req.query;
  let query = { ownerId: req.user.id, isDeleted: false };

  if (keyword) query.fullName = { $regex: keyword, $options: "i" };
  if (city) query.city = city;
  if (company) query.company = company;
  if (groupId) query.groupId = groupId;

  const contacts = await Contact.find(query).populate("groupId");
  res.json(contacts);
};

export const updateContact = async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(contact);
};

export const deleteContact = async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
  res.json(contact);
};

// ==================== CÁC TRUY VẤN BÀI TẬP ====================
export const getContactsByUser = async (req, res) => {
  const contacts = await Contact.find({ ownerId: req.params.userId, isDeleted: false }).populate("groupId");
  res.json(contacts);
};

export const getContactsByGroup = async (req, res) => {
  const contacts = await Contact.find({ groupId: req.params.groupId, isDeleted: false }).populate("groupId");
  res.json(contacts);
};

export const searchByName = async (req, res) => {
  const contacts = await Contact.find({ fullName: { $regex: req.query.name || "", $options: "i" }, isDeleted: false });
  res.json(contacts);
};

export const getFavoriteContacts = async (req, res) => {
  const contacts = await Contact.find({ ownerId: req.user.id, isFavorite: true, isDeleted: false }).populate("groupId");
  res.json(contacts);
};

export const sortByName = async (req, res) => {
  const contacts = await Contact.find({ ownerId: req.user.id, isDeleted: false }).sort({ fullName: 1 }).populate("groupId");
  res.json(contacts);
};

export const getByCompany = async (req, res) => {
  const contacts = await Contact.find({ company: req.query.company || "FPT", isDeleted: false }).populate("groupId");
  res.json(contacts);
};

export const filterHN_CongViec = async (req, res) => {
  const contacts = await Contact.find({ city: "Hà Nội", groupId: req.query.groupId, isDeleted: false }).populate("groupId");
  res.json(contacts);
};

export const contactsWithGroupName = async (req, res) => {
  const contacts = await Contact.find({ ownerId: req.user.id, isDeleted: false }).populate("groupId", "name");
  res.json(contacts);
};

export const countByCity = async (req, res) => {
  const result = await Contact.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: "$city", count: { $sum: 1 } } }
  ]);
  res.json(result);
};

export const top3Groups = async (req, res) => {
  const result = await Contact.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: "$groupId", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 3 },
    { $lookup: { from: "groups", localField: "_id", foreignField: "_id", as: "groupInfo" } }
  ]);
  res.json(result);
};

export const duplicatePhones = async (req, res) => {
  const result = await Contact.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: "$phone", count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } }
  ]);
  res.json(result);
};

export const noInteraction = async (req, res) => {
  const contacts = await Contact.find({ interactions: { $size: 0 }, isDeleted: false }).populate("groupId");
  res.json(contacts);
};

export const avgInteractions = async (req, res) => {
  const result = await Contact.aggregate([
    { $match: { isDeleted: false } },
    { $project: { count: { $size: "$interactions" } } },
    { $group: { _id: null, avg: { $avg: "$count" } } }
  ]);
  res.json(result);
};

export const contactsByMonth = async (req, res) => {
  const result = await Contact.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: { month: { $month: "$createdAt" } }, count: { $sum: 1 } } },
    { $sort: { "_id.month": 1 } }
  ]);
  res.json(result);
};

// ==================== IMPORT / EXPORT CSV ====================
// EXPORT CSV
export const exportContactsToCSV = async (req, res) => {
  try {
    const contacts = await Contact.find({ 
      ownerId: req.user.id, 
      isDeleted: false 
    }).populate("groupId", "name");

    const data = contacts.map(c => ({
      fullName: c.fullName,
      phone: c.phone,
      email: c.email || "",
      address: c.address || "",
      city: c.city || "",
      company: c.company || "",
      group: c.groupId ? c.groupId.name : "",
      isFavorite: c.isFavorite ? "Yes" : "No",
      createdAt: c.createdAt.toISOString().split("T")[0]
    }));

    const parser = new Parser();
    const csvString = parser.parse(data);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=contacts_${req.user.id}.csv`);
    res.send(csvString);
  } catch (error) {
    res.status(500).json({ message: "Lỗi export CSV", error: error.message });
  }
};

// IMPORT CSV
export const importContactsFromCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Vui lòng upload file CSV" });
    }

    const results = [];
    const filePath = req.file.path;

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", async () => {
        const imported = [];

        for (const row of results) {
          const contact = await Contact.create({
            fullName: row.fullName,
            phone: row.phone,
            email: row.email || null,
            address: row.address || null,
            city: row.city || null,
            company: row.company || null,
            groupId: null,
            ownerId: req.user.id,
            isFavorite: row.isFavorite === "Yes" || row.isFavorite === "true",
            interactions: []
          });
          imported.push(contact);
        }

        fs.unlinkSync(filePath); // Xóa file tạm

        res.json({
          message: `Import thành công ${imported.length} liên hệ`,
          count: imported.length
        });
      });
  } catch (error) {
    res.status(500).json({ message: "Lỗi import CSV", error: error.message });
  }
};

// Export middleware upload
export { upload };