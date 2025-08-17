const express = require('express');
const { ObjectId } = require('mongodb');
const router = express.Router();
const multer = require('multer');
const path = require('path');


// Set up file storage (use in-memory if deploying to cloud)
const storage = multer.memoryStorage();
const upload = multer({ storage });

module.exports = (claimsCollection, quotesCollection) => {
  // ✅ Submit a new claim
  router.post('/', upload.single('document'), async (req, res) => {
    try {
      const { quoteId, reason, policyName, email } = req.body;

      const claim = {
        quoteId,
        policyName,
        email,
        reason,
        status: 'pending',
        createdAt: new Date(),
        document: {
          name: req.file.originalname,
          mimetype: req.file.mimetype,
          buffer: req.file.buffer, // In production, upload to a cloud like Cloudinary
        }
      };

      const existing = await claimsCollection.findOne({ quoteId });
      if (existing) {
        return res.status(400).json({ error: 'Claim already submitted for this policy' });
      }

      const result = await claimsCollection.insertOne(claim);
      res.status(201).json({ message: 'Claim submitted', id: result.insertedId });
    } catch (err) {
      res.status(500).json({ error: 'Failed to submit claim', message: err.message });
    }
  });

  // ✅ Get user's claims (optional for frontend display)
  router.get('/user/:email', async (req, res) => {
    try {
      const claims = await claimsCollection.find({ email: req.params.email }).toArray();
      res.send(claims);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch claims', message: err.message });
    }
  });

//   fetch all claims

router.get('/',  async (req, res) => {
  try {
    const claims = await claimsCollection.find().toArray();
    res.send(claims);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch claims' });
  }
});

// approve a claim 

router.patch('/claims/approve/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const result = await claimsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: 'approved' } }
    );
    res.send(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to approve claim' });
  }
});



  return router;
};
