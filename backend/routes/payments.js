const express = require('express');
const router = express.Router();

// Mock payment - in production integrate Stripe/Razorpay
router.post('/initiate', async (req, res) => {
  const { orderId, amount } = req.body;
  // Simulate payment initiation
  res.json({ success: true, paymentId: 'PAY_' + Date.now(), amount, message: 'Payment initiated (demo mode)' });
});

router.post('/webhook', async (req, res) => {
  // Handle payment gateway webhooks
  res.json({ received: true });
});

module.exports = router;
