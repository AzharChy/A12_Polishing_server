const { ObjectId } = require('mongodb');

const verifyAdmin = (usersCollection) => {
  return async (req, res, next) => {
    try {
      const email = req.user?.email;
      if (!email) return res.status(401).json({ error: 'Unauthorized access' });

      const user = await usersCollection.findOne({ email });
      if (user?.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden: Admins only' });
      }

      next();
    } catch (err) {
      res.status(500).json({ error: 'Server error', message: err.message });
    }
  };
};

module.exports = verifyAdmin;
