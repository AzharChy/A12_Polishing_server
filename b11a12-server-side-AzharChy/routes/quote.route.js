const { ObjectId } = require('mongodb');



module.exports = (quotesCollection) => {
  const router = require('express').Router();

  // ✔ POST - Save quote
  router.post('/',  async (req, res) => {
    try {
      const quoteData = req.body;
      quoteData.createdAt = new Date();
      const result = await quotesCollection.insertOne(quoteData);
      res.status(201).send(result);
    } catch (error) {
      res.status(500).send({ error: 'Failed to save quote', message: error.message });
    }
  });


  //  Get all submitted applications (admin dashboard)
  router.get('/', async (req, res) => {
    try {
      const quotes = await quotesCollection.find({
        status: { $in: ['pending', 'approved', 'rejected'] }
      }).toArray();

      res.send(quotes);
    } catch (error) {
      res.status(500).send({ error: 'Failed to fetch applications', message: error.message });
    }
  });


  //  GET - Fetch quote by ID
  router.get('/:id',  async (req, res) => {
    try {
      const id = req.params.id;
      const quote = await quotesCollection.findOne({ _id: new ObjectId(id) });

      if (!quote) return res.status(404).json({ error: 'Quote not found' });

      res.send(quote);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch quote', message: err.message });
    }
  });

  // ✔ PATCH - Update quote with applicant info
  router.patch('/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const updateData = req.body;

      const result = await quotesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );

      res.send(result);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update quote', message: err.message });
    }
  });


    //  Update status or assign agent
router.patch('/status/:id',  async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;

    const result = await quotesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status } }
    );

    res.send(result);
  } catch (error) {
    res.status(500).send({ error: 'Failed to update status', message: error.message });
  }
});

// assign agent in the manage application pagr

// ✅ PATCH - Assign agent to a quote
router.patch('/assign-agent/:id',  async (req, res) => {
  try {
    const id = req.params.id;
    const { agentEmail } = req.body;

    const result = await quotesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { agentEmail } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ error: 'Quote not found or already has this agent' });
    }

    res.json({ message: 'Agent assigned successfully', result });
  } catch (err) {
    res.status(500).json({ error: 'Failed to assign agent', message: err.message });
  }
});

// get agents

// ✅ GET: All quotes assigned to a specific agent
router.get('/assigned/:agentEmail',  async (req, res) => {
  try {
    const agentEmail = req.params.agentEmail;

    const quotes = await quotesCollection.find({ agentEmail }).toArray();

    res.send(quotes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch assigned quotes', message: err.message });
  }
});

// routes for payment

// Get all policies with payment info for a specific user
router.get('/payments/:email', async (req, res) => {
  try {
    const email = req.params.email;
    const quotes = await quotesCollection
      .find({ email })
      .project({
        policyName: 1,
        paymentStatus: 1,
        monthlyPremium: 1,
        annualPremium: 1,
        agentEmail: 1,
        status: 1
      })
      .toArray();
    res.send(quotes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch payment info', message: err.message });
  }
});


// Update payment status after successful payment
router.patch('/payment-status/:id', async (req, res) => {
  try {
    const id = req.params.id;

    const result = await quotesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { paymentStatus: 'paid' } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ error: 'Quote not found or not updated' });
    }

    res.send({ success: true, message: 'Payment status updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update payment status', message: err.message });
  }
});


// payment intent route 

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // amount in cents
      currency: 'usd',
      payment_method_types: ['card']
    });

    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create payment intent', message: err.message });
  }
});



router.patch('/payment-success/:id', async (req, res) => {
  const id = req.params.id;
  const { amount } = req.body;

  try {
    const result = await quotesCollection.updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          paymentStatus: 'paid',
          amount: amount
        } 
      }
    );
    res.send(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update payment status' });
  }
});







  return router;
};


