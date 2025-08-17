const express = require('express');
const router = express.Router();

module.exports = (newsletterCollection) => {
  // POST: Subscribe to newsletter
  router.post('/', async (req, res) => {
    try {
      const { name, email } = req.body;

      if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
      }

      // Optional: prevent duplicate emails
      const existing = await newsletterCollection.findOne({ email });
      if (existing) {
        return res.status(409).json({ error: 'Already subscribed with this email' });
      }

      const result = await newsletterCollection.insertOne({
        name,
        email,
        subscribedAt: new Date()
      });

      res.status(201).json({ message: 'Subscription successful', id: result.insertedId });
    } catch (err) {
      res.status(500).json({ error: 'Failed to subscribe', message: err.message });
    }
  });

  return router;
};
