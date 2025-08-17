const express = require('express');
const { ObjectId } = require('mongodb');
const router = express.Router();


module.exports = (blogsCollection) => {
  // ✅ POST: Publish a new blog
  router.post('/',async (req, res) => {
    try {
      const { title, content, author, authorEmail } = req.body;

      if (!title || !content || !author || !authorEmail) {
        return res.status(400).json({ error: 'Title, content, author, and authorEmail are required.' });
      }

      const newBlog = {
        title,
        content,
        author,
        authorEmail,
        publishDate: new Date()
      };

      const result = await blogsCollection.insertOne(newBlog);
      res.status(201).json({ message: 'Blog published successfully', insertedId: result.insertedId });
    } catch (err) {
      res.status(500).json({ error: 'Failed to publish blog', message: err.message });
    }
  });

  // ✅ GET: Fetch all blogs (optional/public)
  router.get('/',  async (req, res) => {
    try {
      const blogs = await blogsCollection.find().sort({ publishDate: -1 }).toArray();
      res.json(blogs);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch blogs', message: err.message });
    }
  });

  // ✅ GET: Blogs by authorEmail (for Manage Blogs page)
  router.get('/agent/:email',  async (req, res) => {
    try {
      const email = req.params.email;
      const blogs = await blogsCollection.find({ authorEmail: email }).sort({ publishDate: -1 }).toArray();
      res.json(blogs);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch blogs', message: err.message });
    }
  });

  // ✅ PATCH: Update blog by ID
  router.patch('/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const { title, content } = req.body;

      const result = await blogsCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            title,
            content,
            updatedAt: new Date()
          }
        }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({ error: 'Blog not found' });
      }

      res.json({ message: 'Blog updated successfully' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update blog', message: err.message });
    }
  });

  // ✅ DELETE: Remove blog by ID
  router.delete('/:id',  async (req, res) => {
    try {
      const id = req.params.id;

      const result = await blogsCollection.deleteOne({ _id: new ObjectId(id) });

      if (result.deletedCount === 0) {
        return res.status(404).json({ error: 'Blog not found' });
      }

      res.json({ message: 'Blog deleted successfully' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete blog', message: err.message });
    }
  });



  // PATCH: Increment blog visit count
router.patch('/visit/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await blogsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $inc: { visitCount: 1 } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    res.json({ message: 'Visit count incremented' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to increment visit count', message: err.message });
  }
});

// GET: Fetch single blog by ID
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const blog = await blogsCollection.findOne({ _id: new ObjectId(id) });

    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch blog', message: err.message });
  }
});



  return router;
};
