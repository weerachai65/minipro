import sql from '../src/lib/db';
import 'dotenv/config';

const products = [
  {
    name: 'Modern Sofa',
    price: 25990,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=600&fit=crop',
    description: 'สไตล์โมเดิร์น นั่งสบาย เหมาะกับห้องนั่งเล่น',
    stock: 10,
  },
  {
    name: 'Dining Table Set',
    price: 18990,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800&h=600&fit=crop',
    description: 'โต๊ะอาหาร 4 ที่นั่ง ไม้จริง ทนทาน',
    stock: 5,
  },
  {
    name: 'King Size Bed',
    price: 32990,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&h=600&fit=crop',
    description: 'เตียงนอนขนาดคิงไซส์ พร้อมหัวเตียง',
    stock: 3,
  },
  {
    name: 'Office Chair',
    price: 5990,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800&h=600&fit=crop',
    description: 'เก้าอี้ทำงาน ปรับระดับได้ รองรับหลังดี',
    stock: 15,
  },
  {
    name: 'Bookshelf',
    price: 8990,
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800&h=600&fit=crop',
    description: 'ชั้นวางหนังสือ 5 ชั้น วางของได้เยอะ',
    stock: 8,
  },
  {
    name: 'Smart TV 55"',
    price: 15990,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=600&fit=crop',
    description: 'ทีวี 4K Smart TV ขนาด 55 นิ้ว',
    stock: 12,
  },
  {
    name: 'Table Lamp',
    price: 1290,
    category: 'Decor',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=600&fit=crop',
    description: 'โคมไฟตั้งโต๊ะ ดีไซน์สวย ให้แสงนุ่ม',
    stock: 20,
  },
  {
    name: 'Wall Clock',
    price: 890,
    category: 'Decor',
    image: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&h=600&fit=crop',
    description: 'นาฬิกาแขวนผนัง สไตล์มินิมอล',
    stock: 25,
  },
];

async function seed() {
  try {
    console.log('🌱 Starting database seed...\n');

    // 1. Clear existing data (optional)
    console.log('🗑️  Clearing existing products...');
    await sql`DELETE FROM products`;
    console.log('✅ Products cleared\n');

    // 2. Insert products
    console.log('📦 Inserting products...');
    for (const product of products) {
      const [inserted] = await sql`
        INSERT INTO products (name, price, category, image, description, stock)
        VALUES (
          ${product.name},
          ${product.price},
          ${product.category},
          ${product.image},
          ${product.description},
          ${product.stock}
        )
        RETURNING *
      `;
      console.log(`   ✓ Added: ${inserted.name} (${inserted.category})`);
    }

    console.log('\n✅ Database seeded successfully!');
    console.log(`📊 Total products: ${products.length}`);

    // Show summary
    const result = await sql`
      SELECT category, COUNT(*) as count
      FROM products
      GROUP BY category
      ORDER BY category
    `;

    console.log('\n📈 Products by category:');
    result.forEach((row: any) => {
      console.log(`   ${row.category}: ${row.count} products`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

// Run seed
seed();
