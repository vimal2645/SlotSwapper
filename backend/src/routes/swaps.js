import express from 'express';
import Event from '../models/Event.js';
import SwapRequest from '../models/SwapRequest.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes need authentication
router.use(authenticate);

// Get all swappable slots from OTHER users
router.get('/swappable-slots', async (req, res) => {
  try {
    const slots = await Event.find({
      status: 'SWAPPABLE',
      userId: { $ne: req.userId } // Not equal to current user
    }).populate('userId', 'name email');

    res.json(slots);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching swappable slots' });
  }
});

// Request a swap
router.post('/swap-request', async (req, res) => {
  try {
    const { mySlotId, theirSlotId } = req.body;

    // Check if both slots exist
    const mySlot = await Event.findOne({ _id: mySlotId, userId: req.userId });
    const theirSlot = await Event.findById(theirSlotId);

    if (!mySlot || !theirSlot) {
      return res.status(404).json({ error: 'One or both slots not found' });
    }

    // Check if both slots are swappable
    if (mySlot.status !== 'SWAPPABLE' || theirSlot.status !== 'SWAPPABLE') {
      return res.status(400).json({ error: 'Both slots must be swappable' });
    }

    // Create swap request
    const swapRequest = new SwapRequest({
      mySlotId,
      theirSlotId,
      requesterId: req.userId,
      receiverId: theirSlot.userId
    });

    await swapRequest.save();

    // Update both slots to SWAP_PENDING
    mySlot.status = 'SWAP_PENDING';
    theirSlot.status = 'SWAP_PENDING';
    await mySlot.save();
    await theirSlot.save();

    res.status(201).json({ 
      message: 'Swap request sent successfully',
      swapRequest 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error creating swap request' });
  }
});

// Get incoming swap requests (others want your slots)
router.get('/swap-requests/incoming', async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      receiverId: req.userId,
      status: 'PENDING'
    })
    .populate('mySlotId')
    .populate('theirSlotId')
    .populate('requesterId', 'name email');

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching incoming requests' });
  }
});

// Get outgoing swap requests (you want others' slots)
router.get('/swap-requests/outgoing', async (req, res) => {
  try {
    const requests = await SwapRequest.find({
      requesterId: req.userId,
      status: 'PENDING'
    })
    .populate('mySlotId')
    .populate('theirSlotId')
    .populate('receiverId', 'name email');

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching outgoing requests' });
  }
});

// Respond to a swap request (Accept or Reject)
router.post('/swap-response/:requestId', async (req, res) => {
  try {
    const { accepted } = req.body;
    const swapRequest = await SwapRequest.findById(req.params.requestId);

    if (!swapRequest) {
      return res.status(404).json({ error: 'Swap request not found' });
    }

    // Check if current user is the receiver
    if (swapRequest.receiverId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Get both slots
    const mySlot = await Event.findById(swapRequest.theirSlotId);
    const theirSlot = await Event.findById(swapRequest.mySlotId);

    if (accepted) {
      // ACCEPT: Swap the owners
      const tempUserId = mySlot.userId;
      mySlot.userId = theirSlot.userId;
      theirSlot.userId = tempUserId;

      // Set both back to BUSY
      mySlot.status = 'BUSY';
      theirSlot.status = 'BUSY';

      await mySlot.save();
      await theirSlot.save();

      swapRequest.status = 'ACCEPTED';
      await swapRequest.save();

      res.json({ message: 'Swap accepted successfully' });
    } else {
      // REJECT: Set both slots back to SWAPPABLE
      mySlot.status = 'SWAPPABLE';
      theirSlot.status = 'SWAPPABLE';

      await mySlot.save();
      await theirSlot.save();

      swapRequest.status = 'REJECTED';
      await swapRequest.save();

      res.json({ message: 'Swap rejected successfully' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Error responding to swap request' });
  }
});

export default router;
