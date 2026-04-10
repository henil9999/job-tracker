import express from 'express';
import mongoose from 'mongoose';
import Job from '../models/Job.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// GET all jobs for logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const jobs = await Job.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST add new job
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      companyName, jobTitle, status,
      appliedDate, interviewDate,
      salary, jobUrl, notes
    } = req.body;

    const job = new Job({
      userId: req.user.id,
      companyName,
      jobTitle,
      status,
      appliedDate,
      interviewDate,
      salary,
      jobUrl,
      notes
    });

    await job.save();
    res.status(201).json(job);

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT update a job
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.status(200).json(job);

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE a job
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.status(200).json({ message: 'Job deleted successfully' });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET stats for Chart.js
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const stats = await Job.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user.id)
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json(stats);

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;