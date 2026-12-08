const RepairRequest = require('../models/repairRequest.model');

const getItemOr404 = (req, res) => {
  const id = Number(req.params.id);
  const item = RepairRequest.findById(id);
  if (!item) {
    res.status(404).json({ success: false, message: `ไม่พบคำขอแจ้งซ่อมรหัส ${req.params.id}` });
    return null;
  }
  return item;
};

exports.getAll = (req, res) => {
  const data = RepairRequest.findAll(req.query);
  res.status(200).json({ success: true, count: data.length, data });
};

exports.getById = (req, res) => {
  const item = getItemOr404(req, res);
  if (!item) return;
  res.status(200).json({ success: true, data: item });
};

exports.create = (req, res) => {
  const item = RepairRequest.create(req.body);
  res.status(201).json({ success: true, data: item });
};

exports.update = (req, res) => {
  const item = getItemOr404(req, res);
  if (!item) return;
  const updated = RepairRequest.update(item.requestId, req.body);
  res.status(200).json({ success: true, data: updated });
};

exports.remove = (req, res) => {
  const item = getItemOr404(req, res);
  if (!item) return;
  if (item.technicianId) {
    return res.status(409).json({ success: false, message: 'ช่างรับงานแล้ว ไม่สามารถยกเลิกได้' });
  }
  RepairRequest.remove(item.requestId);
  res.status(204).send();
};