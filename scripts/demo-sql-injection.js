// เปรียบเทียบ: ต่อสตริง SQL เอง (อันตราย) กับ Parameterized Query (ปลอดภัย)

// รัน: npm run demo:injection
const pool = require('../src/config/db');
(async () => {
const attack = "x' OR '1'='1"; // ข้อความที่ผู้ไม่หวังดีพิมพ์เข้ามา
// แบบอันตราย: เอาข้อความไปต่อใน SQL ตรง ๆ
const unsafeSql = `SELECT user_id, name FROM users WHERE user_id = '${attack}'`;
const [bad] = await pool.query(unsafeSql);
console.log('SQL ที่ถูกส่งจริง:', unsafeSql);
console.log(' ต่อสตริง: ได้ข้อมูลออกมา', bad.length, 'แถว (หลุดทั้งตาราง!)');
// แบบปลอดภัย: ใช้ ? แล้วส่งค่าแยก ฐานข้อมูลมองเป็นข้อความธรรมดา
const [good] = await pool.execute(`SELECT user_id, name FROM users WHERE user_id
= ?`, [attack]);
console.log(' Parameterized Query: ได้ข้อมูลออกมา', good.length, 'แถว (ปลอดภัย)');
await pool.end();
})().catch((err) => { console.error('เกิดข้อผิดพลาด:', err.message); process.exit(1); });