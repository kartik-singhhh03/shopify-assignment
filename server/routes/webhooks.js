const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const Shop = require('../models/Shop');

// Webhook: app/uninstalled - cleans up shop data
router.post('/app-uninstalled', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const hmac = req.get('X-Shopify-Hmac-Sha256');
    const body = req.body;
    
    const hash = crypto
      .createHmac('sha256', process.env.SHOPIFY_API_SECRET)
      .update(body, 'utf8')
      .digest('base64');

    if (hash !== hmac) {
      return res.status(401).send('Unauthorized');
    }

    const shopDomain = req.get('X-Shopify-Shop-Domain');
    await Shop.deleteOne({ shop: shopDomain });
    console.log(` Shop ${shopDomain} data cleaned up`);

    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Error');
  }
});

module.exports = router;
