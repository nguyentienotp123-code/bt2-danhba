import Group from "../models/Group.js";

export const createGroup = async (req, res) => {
  const group = await Group.create({ ...req.body, ownerId: req.user.id });
  res.json(group);
};

export const getGroups = async (req, res) => {
  const groups = await Group.find({ isDeleted: false });
  res.json(groups);
};

export const updateGroup = async (req, res) => {
  const group = await Group.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(group);
};

export const deleteGroup = async (req, res) => {
  const group = await Group.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
  res.json(group);
};