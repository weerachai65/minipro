# GlobalHouse Backend API

Backend API สำหรับระบบ GlobalHouse E-commerce ใช้ Bun + Elysia.js

## 🚀 การติดตั้ง

```bash
# ติดตั้ง dependencies
bun install

# รัน development server
bun run dev

# รัน production
bun start
```

## 📡 API Endpoints

### Products
- `GET /api/products` - ดึงสินค้าทั้งหมด
- `GET /api/products/:id` - ดึงสินค้าตาม ID

### Cart
- `GET /api/cart` - ดึงข้อมูลตะกร้า
- `POST /api/cart` - เพิ่มสินค้าลงตะกร้า
  ```json
  { "productId": 1, "quantity": 2 }
  ```
- `PUT /api/cart/:id` - อัปเดตจำนวนสินค้า
  ```json
  { "quantity": 3 }
  ```
- `DELETE /api/cart/:id` - ลบสินค้าจากตะกร้า
- `DELETE /api/cart` - ล้างตะกร้าทั้งหมด

### Orders
- `POST /api/orders` - สร้างคำสั่งซื้อจากตะกร้า
- `GET /api/orders` - ดึงคำสั่งซื้อทั้งหมด
- `GET /api/orders/:id` - ดึงคำสั่งซื้อตาม ID

## 🛠️ เทคโนโลยี

- **Bun** - JavaScript runtime
- **Elysia.js** - Web framework
- **TypeScript** - Type safety
- **In-Memory Storage** - Mock data

## 📝 หมายเหตุ

- ข้อมูลทั้งหมดเก็บใน memory (รีสตาร์ทจะหาย)
- CORS เปิดให้ http://localhost:3000
- Port: 8000
