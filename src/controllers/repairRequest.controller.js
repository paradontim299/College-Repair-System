const RepairRequest = require('../models/repairRequest.model');
const notFound = (res, id) =>
res.status(404).json({ success: false, message: `ไม่พบคำขอแจ้งซ่อมรหัส ${id}` });
exports.getAll = async (req, res, next) => {
try {
const data = await RepairRequest.findAll(req.query);
res.status(200).json({ success: true, count: data.length, data });
} catch (err) { next(err); }
};
exports.getById = async (req, res, next) => {
try {
const item = await RepairRequest.findById(Number(req.params.id));
if (!item) return notFound(res, req.params.id);
res.status(200).json({ success: true, data: item });
} catch (err) { next(err); }
};
exports.create = async (req, res, next) => {
try {
const item = await RepairRequest.create(req.body);
res.status(201).json({ success: true, data: item });
} catch (err) {
// รหัสเครื่องหรือผู้แจ้งไม่มีในฐานข้อมูล (ผิด Foreign Key)
if (err.code === 'ER_NO_REFERENCED_ROW_2') {
return res.status(400).json({ success: false, errors: ['computerId หรือ reporterId ไม่มีในระบบ'] });
}
next(err);
}
};
exports.update = async (req, res, next) => {

try {
const id = Number(req.params.id);
if (!(await RepairRequest.findById(id))) return notFound(res, req.params.id);
const data = await RepairRequest.update(id, req.body);
res.status(200).json({ success: true, data });
} catch (err) {
if (err.code === 'ER_NO_REFERENCED_ROW_2') {
return res.status(400).json({ success: false, errors: ['technicianId ไม่มีในระบบ'] });
}
next(err);
}
};
exports.remove = async (req, res, next) => {
try {
const id = Number(req.params.id);
const item = await RepairRequest.findById(id);
if (!item) return notFound(res, req.params.id);
if (item.technicianId) {
return res.status(409).json({ success: false, message: 'ช่างรับงานแล้ว ไม่สามารถยกเลิกได้'
});
}
await RepairRequest.remove(id);
res.status(204).send();
} catch (err) { next(err); }
};
// PUT /api/v1/repair-requests/:id/accept body: { "technicianId": "tec01" }
exports.accept = async (req, res, next) => {
try {
const { technicianId } = req.body || {};
if (!technicianId) return res.status(400).json({ success: false, errors:
['กรุณาระบุ technicianId'] });
const result = await RepairRequest.accept(Number(req.params.id), technicianId);
if (result.code === 404) return notFound(res, req.params.id);
if (result.code === 409) return res.status(409).json({ success: false, message:
'งานนี้มีช่างรับแล้ว' });
res.status(200).json({ success: true, data: result.data });
} catch (err) {
if (err.code === 'ER_NO_REFERENCED_ROW_2') {
return res.status(400).json({ success: false, errors: ['technicianId ไม่มีในระบบ'] });
}
next(err);
}
};