const express = require('express');
const router = express.Router();



module.exports = (usersCollection) => {
  // Create user
  router.post('/', async (req, res) => {
    try {
    
    const user = req.body;
      const existing = await usersCollection.findOne({ email: user.email });

      if (existing) {
        return res.status(200).json({ message: 'User already exists', inserted: false });
      }

      const result = await usersCollection.insertOne(user);
      res.status(201).json({ message: 'User created', inserted: true, id: result.insertedId });
    } catch (err) {
      res.status(500).json({ error: 'Failed to save user', details: err.message });
    }
  });

  // 🔍 Get user by email
 router.get('/',   async (req, res) => {
  try {
    const { email, role, activeStatus } = req.query;

    // Get user by email
    if (email) {
      const user = await usersCollection.findOne({ email });
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json(user);
    }

    // Build filter dynamically
    const filter = {};
    if (role) filter.role = role;
    if (activeStatus) filter.activeStatus = activeStatus;

    const users = await usersCollection.find(filter).toArray();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users', details: err.message });
  }
});



  // 🛠️ PATCH: Update user by email
router.patch('/:email',   async (req, res) => {
  try {
    const email = req.params.email;
    const updateData = req.body;

    const result = await usersCollection.updateOne(
      { email },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User updated successfully', modifiedCount: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user', details: err.message });
  }
});

// admin route

router.get('/admin/:email',   async (req, res) => {
  try {
    const email = req.params.email;
    const user = await usersCollection.findOne({ email });
    const isAdmin = user?.role === 'admin';
    res.json({ isAdmin });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check admin', message: err.message });
  }
});

// delete user
router.delete('/:email',   async (req, res) => {
  try {
    const email = req.params.email;
    const result = await usersCollection.deleteOne({ email });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user', message: err.message });
  }
});

// path for agent route

// ✅ Check if user is an agent
router.get('/agent/:email', async (req, res) => {
  try {
    const email = req.params.email;
    const user = await usersCollection.findOne({ email });

    const isAgent = user?.role === 'agent' && user?.activeStatus === 'approved';
    res.json({ isAgent });
  } catch (err) {
    res.status(500).json({ error: 'Failed to check agent', message: err.message });
  }
});





  return router;
};


// admin password: site @dmin 
// name ad@min.com
