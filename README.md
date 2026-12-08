# 🛠️ ระบบแจ้งซ่อมคอมพิวเตอร์และอุปกรณ์ของวิทยาลัย (College Repair System)

![Node.js](https://img.shields.io/badge/Node.js-Express%204.18-339933?style=flat-square&logo=node.js&logoColor=white)
![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)
![API](https://img.shields.io/badge/REST%20API-v1-orange?style=flat-square)

ระบบ Back-End REST API สำหรับรับแจ้งซ่อมคอมพิวเตอร์และอุปกรณ์ภายในห้องปฏิบัติการของวิทยาลัย พัฒนาด้วย **Node.js** และ **Express.js** รองรับการสร้าง ติดตาม แก้ไขสถานะ และยกเลิกคำขอแจ้งซ่อม

---

## ✨ ความสามารถหลัก

- **แจ้งซ่อมอุปกรณ์** — บันทึกข้อมูลเครื่อง (`computerId`), ห้อง (`roomId`), ผู้แจ้ง (`reporterId`) และอาการเสีย (`symptom`) พร้อมตรวจสอบความถูกต้องของข้อมูลก่อนบันทึก
- **ค้นหาและกรองรายการ** — ดึงรายการคำขอแจ้งซ่อมทั้งหมด หรือกรองตามสถานะ (`status`) และห้อง (`roomId`)
- **ติดตามและอัปเดตสถานะงานซ่อม** — มอบหมายช่าง (`technicianId`), เพิ่มบันทึกผลการซ่อม (`resultNote`) และบันทึกเวลาซ่อมเสร็จ (`completedAt`) อัตโนมัติเมื่อสถานะเป็น `ซ่อมเสร็จ`
- **ป้องกันการยกเลิกงานที่ช่างรับแล้ว** — ไม่อนุญาตให้ลบคำขอแจ้งซ่อมที่มีการระบุ `technicianId` แล้ว (คืนค่า HTTP `409 Conflict`)

---

## 🧰 เทคโนโลยีที่ใช้

| รายการ | รายละเอียด |
| :--- | :--- |
| **Runtime** | Node.js |
| **Framework** | Express `^4.18.2` |
| **Dev Tool** | Nodemon `^3.0.1` |
| **การจัดเก็บข้อมูล** | In-Memory Array (`src/models/repairRequest.model.js`) |

---

## 📁 โครงสร้างโปรเจกต์

```text
college-repair-system/
├── server.js                                  # จุดเริ่มต้นเซิร์ฟเวอร์ (ค่าเริ่มต้น Port 3000)
├── package.json                               # ข้อมูลโปรเจกต์, scripts และ dependencies
├── .gitignore                                 # รายการไฟล์ที่ไม่ติดตามใน Git (node_modules/)
├── README.md                                  # เอกสารแนะนำการใช้งานโปรเจกต์
└── src/
    ├── app.js                                 # ตั้งค่า Express, Routing และ Error Handling
    ├── routes/
    │   └── repairRequest.routes.js            # กำหนดเส้นทาง /api/v1/repair-requests
    ├── controllers/
    │   └── repairRequest.controller.js        # จัดการตรรกะ Request / Response
    ├── middlewares/
    │   └── validateRepairRequest.js           # ตรวจสอบความถูกต้องของ Request Body
    └── models/
        └── repairRequest.model.js             # โมเดลข้อมูลและสถานะคำขอแจ้งซ่อม
```

---

## 🚀 การติดตั้งและเริ่มต้นใช้งาน

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. รันเซิร์ฟเวอร์

- **โหมดปกติ:**

  ```bash
  npm start
  ```

- **โหมดพัฒนา (Auto-reload ด้วย Nodemon):**

  ```bash
  npm run dev
  ```

เมื่อรันสำเร็จ เซิร์ฟเวอร์จะทำงานที่ `http://localhost:3000` (สามารถเปลี่ยนพอร์ตได้ผ่าน Environment Variable `PORT`)

---

## 📡 เอกสาร API (`v1`)

Base URL: `http://localhost:3000`

### ภาพรวม Endpoints

| Method | Endpoint | คำอธิบาย |
| :--- | :--- | :--- |
| `GET` | `/` | ตรวจสอบสถานะความพร้อมของ API |
| `GET` | `/api/v1/repair-requests` | ดึงรายการคำขอแจ้งซ่อมทั้งหมด (กรองด้วย `?status=` หรือ `?roomId=`) |
| `GET` | `/api/v1/repair-requests/:id` | ดึงข้อมูลคำขอแจ้งซ่อมตามรหัส `requestId` |
| `POST` | `/api/v1/repair-requests` | สร้างคำขอแจ้งซ่อมใหม่ |
| `PUT` | `/api/v1/repair-requests/:id` | อัปเดตข้อมูลหรือสถานะคำขอแจ้งซ่อม |
| `DELETE` | `/api/v1/repair-requests/:id` | ลบ/ยกเลิกคำขอแจ้งซ่อม (เฉพาะรายการที่ยังไม่มี `technicianId`) |

### สถานะคำขอแจ้งซ่อมที่รองรับ (`status`)

- `รอดำเนินการ` *(ค่าเริ่มต้นเมื่อสร้างคำขอใหม่)*
- `กำลังซ่อม`
- `รออะไหล่`
- `ซ่อมเสร็จ` *(ระบบจะบันทึก `completedAt` อัตโนมัติ)*

---

## 🧪 ตัวอย่างการใช้งาน

### ตรวจสอบสถานะเซิร์ฟเวอร์

```bash
curl http://localhost:3000/
```

```json
{
  "message": "Repair API พร้อมใช้งาน",
  "version": "v1"
}
```

### สร้างคำขอแจ้งซ่อมใหม่ (`POST /api/v1/repair-requests`)

> **เงื่อนไขการตรวจสอบ:** ต้องระบุ `computerId`, `roomId`, `reporterId` และ `symptom` ต้องมีความยาวอย่างน้อย 5 ตัวอักษร

```bash
curl -X POST http://localhost:3000/api/v1/repair-requests \
  -H "Content-Type: application/json" \
  -d '{
    "computerId": "LAB1-PC05",
    "roomId": "LAB1",
    "reporterId": "std002",
    "symptom": "หน้าจอไม่แสดงผล"
  }'
```

**ตัวอย่างผลลัพธ์ (`201 Created`):**

```json
{
  "success": true,
  "data": {
    "requestId": 2,
    "computerId": "LAB1-PC05",
    "roomId": "LAB1",
    "reporterId": "std002",
    "technicianId": null,
    "symptom": "หน้าจอไม่แสดงผล",
    "status": "รอดำเนินการ",
    "resultNote": "",
    "createdAt": "2026-12-08T03:00:00.000Z",
    "completedAt": null
  }
}
```

### อัปเดตสถานะงานซ่อม (`PUT /api/v1/repair-requests/:id`)

ฟิลด์ที่รองรับการแก้ไข: `computerId`, `roomId`, `symptom`, `status`, `technicianId`, `resultNote`

```bash
curl -X PUT http://localhost:3000/api/v1/repair-requests/1 \
  -H "Content-Type: application/json" \
  -d '{
    "technicianId": "tech01",
    "status": "ซ่อมเสร็จ",
    "resultNote": "เปลี่ยนสาย Power Supply เรียบร้อย"
  }'
```

### ดึงรายการคำขอแบบมีเงื่อนไข (`GET /api/v1/repair-requests`)

```bash
curl "http://localhost:3000/api/v1/repair-requests?status=รอดำเนินการ&roomId=LAB1"
```

---

## ⚠️ รหัสสถานะ HTTP ที่ระบบส่งกลับ

| Status Code | ความหมาย |
| :--- | :--- |
| `200 OK` | ดึงข้อมูลหรืออัปเดตสำเร็จ |
| `201 Created` | สร้างคำขอแจ้งซ่อมสำเร็จ |
| `204 No Content` | ลบคำขอแจ้งซ่อมสำเร็จ |
| `400 Bad Request` | ข้อมูลไม่ครบถ้วน, รูปแบบ JSON ไม่ถูกต้อง หรือค่า `status` ไม่อยู่ในรายการที่กำหนด |
| `404 Not Found` | ไม่พบเส้นทาง API หรือไม่พบคำขอแจ้งซ่อมตามรหัสที่ระบุ |
| `409 Conflict` | ไม่สามารถยกเลิกคำขอได้ เนื่องจากช่างรับงานแล้ว (`technicianId` ไม่เป็นค่าว่าง) |
| `500 Internal Server Error` | เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์ |
