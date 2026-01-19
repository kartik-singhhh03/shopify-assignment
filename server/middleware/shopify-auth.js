const crypto = require('crypto');
const axios = require('axios');
const Shop = require('../models/Shop');

// Begin OAuth - redirects merchant to Shopify authorization
const begin = async (req, res) => {
  try {
    const shop = req.query.shop;
    
    if (!shop) {
      return res.status(400).json({ error: 'Missing shop parameter' });
    }

    if (!shop.match(/^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/)) {
      return res.status(400).json({ error: 'Invalid shop domain' });
    }

    const scopes = process.env.SHOPIFY_SCOPES;
    const redirectUri = `${process.env.SHOPIFY_APP_URL}/api/auth/callback`;
    const nonce = crypto.randomBytes(16).toString('hex');
    global.oauthNonce = nonce;

    const authUrl = `https://${shop}/admin/oauth/authorize?` +
      `client_id=${process.env.SHOPIFY_API_KEY}` +
      `&scope=${scopes}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&state=${nonce}`;

    res.redirect(authUrl);
  } catch (error) {
    console.error('OAuth begin error:', error);
    res.status(500).json({ error: 'Failed to begin OAuth', message: error.message });
  }
};

// OAuth Callback - saves shop to MongoDB after approval
const callback = async (req, res) => {
  try {
    const { shop, code, state } = req.query;

    if (state !== global.oauthNonce) {
      return res.status(403).json({ error: 'Request origin cannot be verified' });
    }

    // Exchange code for access token
    const tokenResponse = await axios.post(
      `https://${shop}/admin/oauth/access_token`,
      {
        client_id: process.env.SHOPIFY_API_KEY,
        client_secret: process.env.SHOPIFY_API_SECRET,
        code: code,
      }
    );

    const accessToken = tokenResponse.data.access_token;

    // Save or update shop in database
    let shopRecord = await Shop.findOne({ shop });

    if (shopRecord) {
      console.log(`🔄 Shop ${shop} already exists, updating...`);
      shopRecord.accessToken = accessToken;
      shopRecord.updatedAt = new Date();
      await shopRecord.save();
    } else {
      console.log(`✨ New shop ${shop} installing app...`);
      shopRecord = new Shop({
        shop,
        accessToken,
        installedAt: new Date(),
        message: 'Thank you for your order!',
      });
      await shopRecord.save();
      console.log(`✅ Shop ${shop} saved to database`);
    }

    // Register uninstall webhook
    try {
      await axios.post(
        `https://${shop}/admin/api/2024-01/webhooks.json`,
        {
          webhook: {
            topic: 'app/uninstalled',
            address: `${process.env.SHOPIFY_APP_URL}/api/webhooks/app-uninstalled`,
            format: 'json'
          }
        },
        {
          headers: {
            'X-Shopify-Access-Token': accessToken,
            'Content-Type': 'application/json'
          }
        }
      );
      console.log('✅ Uninstall webhook registered');
    } catch (webhookError) {
      console.log('⚠️ Could not register webhook:', webhookError.message);
    }

    const host = req.query.host || Buffer.from(`${shop}/admin`).toString('base64');
    res.redirect(`/?shop=${shop}&host=${host}`);
    
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.status(500).json({ error: 'Failed to complete OAuth', message: error.message });
  }
};

// Verify request is from an installed shop
const verifyRequest = async (req, res, next) => {
  try {
    const shop = req.query.shop || req.body.shop || req.headers['x-shopify-shop'];
    
    if (!shop) {
      return res.status(401).json({ error: 'Missing shop parameter' });
    }

    const shopRecord = await Shop.findOne({ shop });
    
    if (!shopRecord) {
      return res.status(401).json({ error: 'Shop not found. Please install the app first.' });
    }

    req.shopRecord = shopRecord;
    next();
    
  } catch (error) {
    console.error('Verify request error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

module.exports = {
  begin,
  callback,
  verifyRequest,
};
