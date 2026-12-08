// เชื่อมต่อ MySQL ผ่าน Connection Pool (ค่าอ่านจากไฟล์ .env)
require('dotenv').config({ quiet: true });
const mysql = require('mysql2/promise');
const pool = mysql.createPool({
host: process.env.DB_HOST || 'localhost',
port: Number(process.env.DB_PORT) || 3306,
user: process.env.DB_USER || 'root',
password: process.env.DB_PASSWORD || '',
database: process.env.DB_NAME || 'repair_db',
charset: 'utf8mb4',
connectionLimit: Number(process.env.DB_POOL_LIMIT) || 10, // จ านวน connection สูงสุด
queueLimit: 0, // 0 = คิวรอได้ไม่จ ากัด
waitForConnections: true, // ถ้าเต็มให้รอคิว ไม่ error ทันที
enableKeepAlive: true, // ส่งสัญญาณกันการเชื่อมต่อหลุด
dateStrings: true
});
module.exports = pool;