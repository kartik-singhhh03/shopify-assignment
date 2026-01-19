require('dotenv').config();
const mongoose = require('mongoose');
const Shop = require('./models/Shop');

// Script to add a test shop to the database for local testing
async function addTestShop() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(' MongoDB connected');

    const testShop = 'test-shop.myshopify.com';
    
    // Check if shop already exists
    let shop = await Shop.findOne({ shop: testShop });
    
    if (shop) {
      console.log(' Test shop already exists:', testShop);
    } else {
      shop = new Shop({
        shop: testShop,
        accessToken: 'test-token-for-development',
        message: 'Thank you for your order!',
        installedAt: new Date(),
      });
      await shop.save();
      console.log('Test shop created:', testShop);
    }

    console.log('\n You can now access the app at:');
    console.log(`   http://localhost:3001?shop=${testShop}`);
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(' Error:', error);
    process.exit(1);
  }
}

addTestShop();
