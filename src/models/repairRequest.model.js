// Model ที่ใช้ฐานข้อมูล MySQL จริง — ทุกคำสั่งใช้ Parameterized Query (เครื่องหมาย ?)
const pool = require('../config/db');
const STATUSES = ['รอดำเนินการ', 'กำลังซ่อม', 'รออะไหล่', 'ซ่อมเสร็จ'];

const SELECT = `
SELECT r.request_id AS requestId, r.computer_id AS computerId, c.room_id AS roomId,
r.reporter_id AS reporterId, r.technician_id AS technicianId, r.symptom,
r.status, r.result_note AS resultNote, r.created_at AS createdAt,
r.completed_at AS completedAt
FROM repair_requests r
JOIN computers c ON c.computer_id = r.computer_id`;

const findAll = async (filter = {}) => {
    let sql = SELECT + ' WHERE 1=1';
    const params = [];
    if (filter.status) { sql += ' AND r.status = ?'; params.push(filter.status); }
    if (filter.roomId) { sql += ' AND c.room_id = ?'; params.push(filter.roomId); }
    sql += ' ORDER BY r.request_id';
    const [rows] = await pool.execute(sql, params);
    return rows;
};

const findById = async (id) => {
    const [rows] = await pool.execute(SELECT + ' WHERE r.request_id = ?', [id]);
    return rows[0] || null;
};

const create = async (data) => {
    const [result] = await pool.execute(
        'INSERT INTO repair_requests (computer_id, reporter_id, symptom) VALUES (?, ?, ?)',
        [data.computerId, data.reporterId, data.symptom]
    );
    return findById(result.insertId);
};

const update = async (id, data) => {
    const map = {
        symptom: 'symptom',
        status: 'status',
        technicianId: 'technician_id',
        resultNote: 'result_note'
    };
    const sets = [];
    const params = [];
    for (const key of Object.keys(map)) {
        if (data[key] !== undefined) {
            sets.push(`${map[key]} = ?`);
            params.push(data[key]);
        }
    }
    if (data.status !== undefined) {
        sets.push("completed_at = IF(status = 'ซ่อมเสร็จ', NOW(), NULL)");
    }
    if (sets.length === 0) return findById(id);

    params.push(id);
    await pool.execute(`UPDATE repair_requests SET ${sets.join(', ')} WHERE request_id = ?`, params);
    return findById(id);
};

const remove = async (id) => {
    const [result] = await pool.execute('DELETE FROM repair_requests WHERE request_id = ?', [id]);
    return result.affectedRows > 0;
};

// ช่างรับงาน: ต้องทำ 2 คำสั่งพร้อมกัน → ใช้ Transaction (BEGIN / COMMIT / ROLLBACK)
const accept = async (id, technicianId) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction(); // BEGIN
        const [rows] = await conn.execute(
            'SELECT technician_id FROM repair_requests WHERE request_id = ? FOR UPDATE',
            [id]
        );
        if (rows.length === 0) { await conn.rollback(); return { code: 404 }; }
        if (rows[0].technician_id) { await conn.rollback(); return { code: 409 }; }

        await conn.execute(
            "UPDATE repair_requests SET technician_id = ?, status = 'กำลังซ่อม' WHERE request_id = ?",
            [technicianId, id]
        );
        await conn.execute(
            "INSERT INTO repair_logs (request_id, action, by_user) VALUES (?, 'accept', ?)",
            [id, technicianId]
        );
        await conn.commit(); // COMMIT
        return { code: 200, data: await findById(id) };
    } catch (err) {
        await conn.rollback(); // ROLLBACK
        throw err;
    } finally {
        conn.release(); // คืน connection ให้ Pool
    }
};

module.exports = { STATUSES, findAll, findById, create, update, remove, accept };