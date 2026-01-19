require('dotenv').config();
const mongoose = require('mongoose');
const Shop = require('./models/Shop');

async function checkDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected to:', mongoose.connection.db.databaseName);
    
    const shops = await Shop.find({});
    console.log(`\n Found ${shops.length} shop(s) in database:\n`);
    
    if (shops.length === 0) {
      console.log('❌ No shops found! Creating test shop...\n');
      
      const testShop = new Shop({
        shop: 'test-shop.myshopify.com',
        accessToken: 'test-token-for-development',
        message: 'Thank you for your order!',
        installedAt: new Date(),
      });
      await testShop.save();
      console.log('✅ Test shop created!\n');
    } else {
      shops.forEach((shop, index) => {
        console.log(`${index + 1}. Shop: ${shop.shop}`);
        console.log(`   Message: "${shop.message}"`);
        console.log(`   Installed: ${shop.installedAt}`);
        console.log(`   Updated: ${shop.updatedAt}\n`);
      });
    }
    
    console.log(' Access your app at:');
    console.log('   http://localhost:3001?shop=test-shop.myshopify.com\n');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkDatabase();
