# River Waste Tracker + Supabase

## ตั้งค่า Supabase

1. สร้างโปรเจกต์ที่ Supabase แล้วเปิด **SQL Editor**
2. คัดลอกเนื้อหาจาก [supabase-schema.sql](./supabase-schema.sql) ไปวางแล้วกด **Run**
3. ไปที่ **Project Settings > API** แล้วคัดลอก Project URL และ Publishable/anon key ลงใน [supabase-config.js](./supabase-config.js)
4. เปิด [index.html](./index.html) ผ่าน Live Server หรือเว็บเซิร์ฟเวอร์ภายในเครื่อง

ระบบที่เชื่อมต่อไว้แล้ว:

- สมัครสมาชิกและเข้าสู่ระบบด้วย Supabase Auth
- ออกจากระบบและจำ session อัตโนมัติ
- เพิ่มข้อมูลขยะลงตาราง `waste_records`
- โหลดรายการข้อมูลของผู้ใช้หลังเข้าสู่ระบบ
- Row Level Security จำกัดให้แต่ละบัญชีเห็นและแก้ไขข้อมูลของตัวเอง

> ห้ามใส่ `service_role key` ในไฟล์หน้าเว็บ ใช้เฉพาะ Publishable/anon key เท่านั้น
