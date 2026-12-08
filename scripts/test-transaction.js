// ทดสอบคุณสมบัติ ACID ของ Transaction รัน: npm run test:transaction
const pool = require('../src/config/db');
const count = async (table) => (await pool.query(`SELECT COUNT(*) AS n FROM
${table}`))[0][0].n;
(async () => {
// ---------- กรณีที่ 1: ส าเร็จทั้งหมด → COMMIT ----------
let conn = await pool.getConnection();
const beforeReq = await count('repair_requests');
const beforeLog = await count('repair_logs');
await conn.beginTransaction();
const [r] = await conn.execute(
`INSERT INTO repair_requests (computer_id, reporter_id, symptom) VALUES (?, ?,
?)`,
['LAB1-PC02', 'std001', 'ทดสอบ Transaction ส าเร็จ']);
await conn.execute(`INSERT INTO repair_logs (request_id, action, by_user) VALUES
(?, 'create', ?)`,
[r.insertId, 'std001']);
await conn.commit();
conn.release();
console.log('กรณีที่ 1 COMMIT : requests', beforeReq, '→', await
count('repair_requests'),
'| logs', beforeLog, '→', await count('repair_logs'), '(เพิ่มทั้งคู่ )');
// ---------- กรณีที่ 2: ค าสั ่งที่ 2 ผิด → ROLLBACK ทั้งหมด (Atomicity) ----------
conn = await pool.getConnection();
const before2 = await count('repair_requests');
try {
await conn.beginTransaction();
const [r2] = await conn.execute(

`INSERT INTO repair_requests (computer_id, reporter_id, symptom) VALUES (?,
?, ?)`,
['LAB1-PC02', 'std001', 'ทดสอบ Transaction ล้มเหลว']);
// ผู้ใช้ 'nobody' ไม่มีอยู่ → ผิด Foreign Key → เกิด error
await conn.execute(`INSERT INTO repair_logs (request_id, action, by_user)
VALUES (?, 'create', ?)`,
[r2.insertId, 'nobody']);
await conn.commit();
} catch (err) {
await conn.rollback();
console.log('กรณีที่ 2 ROLLBACK: เกิดข้อผิดพลาด →', err.code);
} finally {
conn.release();
}
console.log(' requests', before2, '→', await count('repair_requests'),
'(ไม่เพิ่ม เพราะยกเลิกทั้งชุด )');
// ---------- กรณีที่ 3: Consistency — ข้อมูลผิดกติกาเข้าไม่ได้ ----------
try {
await pool.execute(`UPDATE repair_requests SET status = ? WHERE request_id =
1`, [`สถานะมั ่ว`]);
const [[row]] = await pool.query(`SELECT status FROM repair_requests WHERE
request_id = 1`);
console.log(`กรณีที่ 3 Consistency: สถานะยังเป็น`, row.status || `(ว่าง - ควรใช้ STRICT
mode)`);
} catch (err) {
console.log(`กรณีที่ 3 Consistency: ฐานข้อมูลปฏิเสธค่าผิดกติกา →`, err.code, ` `);
}
await pool.end();
})().catch((err) => { console.error(`เกิดข้อผิดพลาด:`, err.message); process.exit(1); });