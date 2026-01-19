const express = require('express');
const router = express.Router();
const Shop = require('../models/Shop');
const { verifyRequest } = require('../middleware/shopify-auth');

// GET /api/message - fetch current message
router.get('/', verifyRequest, async (req, res) => {
  try {
    const { shopRecord } = req;
    res.json({
      success: true,
      message: shopRecord.message,
      shop: shopRecord.shop,
    });
  } catch (error) {
    console.error('Error fetching message:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch message' });
  }
});

// POST /api/message - update message
router.post('/', verifyRequest, async (req, res) => {
  try {
    const { message } = req.body;
    const { shopRecord } = req;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, error: 'Message cannot be empty' });
    }

    if (message.length > 500) {
      return res.status(400).json({ success: false, error: 'Message is too long (max 500 characters)' });
    }

    shopRecord.message = message.trim();
    await shopRecord.save();

    console.log(` Message updated for shop: ${shopRecord.shop}`);
    res.json({
      success: true,
      message: shopRecord.message,
      updatedAt: shopRecord.updatedAt,
    });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({ success: false, error: 'Failed to update message' });
  }
});

module.exports = router;
