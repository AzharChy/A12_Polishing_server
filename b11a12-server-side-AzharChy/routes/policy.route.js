const express = require('express');
const router = express.Router();

module.exports = (policiesCollection) => {
 router.get('/', async (req, res) => {
  try {
    const search = req.query.search;
    const filter = search
      ? { title: { $regex: search, $options: 'i' } }
      : {};

    const result = await policiesCollection.find(filter).toArray();
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: 'Failed to fetch policies', message: err.message });
  }
});

  // GET a single policy by ID
router.get('/:id',  async (req, res) => {
  try {
    const id = req.params.id;
    const { ObjectId } = require('mongodb');
    const policy = await policiesCollection.findOne({ _id: new ObjectId(id) });

    if (!policy) {
      return res.status(404).json({ error: 'Policy not found' });
    }

    res.json(policy);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch policy', message: error.message });
  }
});

 // Increment booking count
  router.patch('/increment/:id',  async (req, res) => {
    try {
      const id = req.params.id;
      const { ObjectId } = require('mongodb');

      const result = await policiesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { totalCount: 1 } }
      );

      if (result.modifiedCount === 0) {
        return res.status(404).send({ error: 'Policy not found or not updated' });
      }

      res.send({ success: true, message: 'Booking count updated' });
    } catch (err) {
      res.status(500).send({ error: 'Failed to update count', message: err.message });
    }
  });

  // add new policy

  router.post('/',  async (req, res) => {
  try {
    const newPolicy = req.body;
    newPolicy.createdAt = new Date();
    newPolicy.totalCount = 0; // default booking count

    const result = await policiesCollection.insertOne(newPolicy);
    res.status(201).json({ message: 'Policy created', insertedId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add policy', message: err.message });
  }
});


// patch policy

router.patch('/:id', async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    const id = req.params.id;
    const updateData = req.body;

    const result = await policiesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Policy not found' });
    }

    res.json({ message: 'Policy updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update policy', message: err.message });
  }
});

// delete policy

router.delete('/:id',  async (req, res) => {
  try {
    const { ObjectId } = require('mongodb');
    const id = req.params.id;

    const result = await policiesCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Policy not found' });
    }

    res.json({ message: 'Policy deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete policy', message: err.message });
  }
});





  return router;
};
