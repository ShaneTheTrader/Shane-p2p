require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const twilio = require('twilio');

const app = express();
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error(err));

// Order Model
const orderSchema = new mongoose.Schema({
  phone: String,
  type: String, // 'buy' or 'sell'
  amount: Number,
  currency: String, // 'LKR' or 'AED'
  status: { type: String, default: 'pending' }
}, { timestamps: true });
const Order = mongoose.model('Order', orderSchema);

// Twilio Setup
const client = new twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

// API Route
app.post('/api/orders', async (req, res) => {
  try {
    const order = await Order.create(req.body);
    
    // WhatsApp Alert to You
    await client.messages.create({
      body: `📢 NEW ORDER #${order._id}\nPhone: ${order.phone}\nType: ${order.type.toUpperCase()} ${order.currency}\nAmount: ${order.amount}`,
      from: 'whatsapp:+14155238886',
      to: `whatsapp:${process.env.YOUR_PHONE}`
    });

    res.status(201).json({ 
      message: 'Order received! We will contact you shortly.',
      orderId: order._id 
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));