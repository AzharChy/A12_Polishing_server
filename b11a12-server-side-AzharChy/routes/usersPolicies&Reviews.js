const express = require('express');
const { ObjectId } = require('mongodb');
const router = express.Router();

module.exports = (quotesCollection, reviewsCollection) => {

  // ✅ Get all policies applied by a user
  router.get('/user/:email', async (req, res) => {
    try {
      const email = req.params.email;
      const quotes = await quotesCollection.find({ email }).toArray();
      res.send(quotes);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch policies', message: err.message });
    }
  });

  // ✅ GET: Single quote by ID (for view details modal)
  router.get('/quote/:id', async (req, res) => {
    try {
      const quote = await quotesCollection.findOne({ _id: new ObjectId(req.params.id) });
      if (!quote) return res.status(404).json({ error: 'Quote not found' });
      res.json(quote);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch quote details', message: err.message });
    }
  });

  // ✅ POST: Submit a review
  router.post('/reviews', async (req, res) => {
    try {
      const review = req.body;

      if (!review.reviewerName || !review.rating || !review.feedback) {
        return res.status(400).json({ error: 'Missing required review fields' });
      }

      review.createdAt = new Date();
      const result = await reviewsCollection.insertOne(review);
      res.status(201).json({ message: 'Review submitted', insertedId: result.insertedId });
    } catch (err) {
      res.status(500).json({ error: 'Failed to submit review', message: err.message });
    }
  });

  // ✅ GET: Homepage testimonials (optional, for public view)
  router.get('/reviews', async (req, res) => {
    try {
      const reviews = await reviewsCollection.find().sort({ createdAt: -1 }).limit(10).toArray();
      res.send(reviews);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch reviews', message: err.message });
    }
  });

  return router;
};
