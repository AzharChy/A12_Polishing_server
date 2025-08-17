// backend/routes/transactions.route.js
const express = require('express');
const router = express.Router();
const { ObjectId } = require('mongodb');



module.exports = (quotesCollection) => {
  //  Get all successful transactions
  router.get('/',   async (req, res) => {
    try {
      const transactions = await quotesCollection
        .find({ paymentStatus: 'paid' })
        .project({
          policyName: 1,
          email: 1,
          paymentStatus: 1,
          monthlyPremium: 1,
          annualPremium: 1,
          paymentFrequency: 1,
          createdAt: 1,
          status:1,
          amount:1,
        })
        .toArray();

      res.send(transactions);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch transactions', message: err.message });
    }
  });

  // ✅ Get total income
  router.get('/total-income',  async (req, res) => {
    try {
      const paidQuotes = await quotesCollection.find({ paymentStatus: 'paid' }).toArray();

      const totalIncome = paidQuotes.reduce((sum, quote) => {
        const amount = quote.paymentFrequency === 'yearly'
          ? parseFloat(quote.annualPremium)
          : parseFloat(quote.monthlyPremium);
        return sum + amount;
      }, 0);

      res.send({ totalIncome });
    } catch (err) {
      res.status(500).json({ error: 'Failed to calculate income', message: err.message });
    }
  });

  return router;
};
