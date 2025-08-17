const express = require('express');
const router = express.Router();
const { ObjectId } = require('mongodb');


module.exports = (policiesCollection) => {
  // Get quote info based on policy ID
  router.get('/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const policy = await policiesCollection.findOne({ _id: new ObjectId(id) });

      if (!policy) {
        return res.status(404).json({ error: 'Policy not found' });
      }

      // For now, just return policy data (you can expand later with quote calculation)
      res.json({
        policyName: policy.title,
        baseRate: 15, // example static rate
        premium: policy.premium,
        category: policy.category,
        eligibility: policy.eligibility
      });

    } catch (err) {
      res.status(500).json({ error: 'Failed to get quote', message: err.message });
    }
  });

  router.get('/quotes', async (req, res) => {
  const quotes = await quotesCollection.find({ status: { $in: ["pending", "approved", "rejected"] } }).toArray();
  res.send(quotes);
});


  return router;
};
