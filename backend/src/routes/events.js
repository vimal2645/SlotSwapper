import express from 'express';
import Event from '../models/Event.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes need authentication
router.use(authenticate);

// Get all events for logged-in user
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({ userId: req.userId }).sort({ startTime: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching events' });
  }
});

// Create new event
router.post('/', async (req, res) => {
  try {
    const { title, startTime, endTime } = req.body;

    const event = new Event({
      title,
      startTime,
      endTime,
      userId: req.userId,
      status: 'BUSY'
    });

    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: 'Error creating event' });
  }
});

// Update event (e.g., mark as swappable)
router.put('/:id', async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, userId: req.userId });
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Update allowed fields
    if (req.body.title) event.title = req.body.title;
    if (req.body.startTime) event.startTime = req.body.startTime;
    if (req.body.endTime) event.endTime = req.body.endTime;
    if (req.body.status) event.status = req.body.status;

    await event.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: 'Error updating event' });
  }
});

// Delete event
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.userId 
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting event' });
  }
});

export default router;
