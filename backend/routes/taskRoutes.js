const express = require('express')
const Task = require('../models/Task')

const router = express.Router()

// Get only logged-in user's tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({
      owner: req.user.id
    }).sort({ createdAt: -1 })

    res.json(tasks)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Add task for logged-in user
router.post('/', async (req, res) => {
  try {
    const task = new Task({
      title: req.body.title,
      owner: req.user.id
    })

    const savedTask = await task.save()
    res.status(201).json(savedTask)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Update only user's own task
router.patch('/:id', async (req, res) => {
  try {
    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id
      },
      { status: req.body.status },
      { new: true, runValidators: true }
    )

    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' })
    }

    res.json(updatedTask)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Delete only user's own task
router.delete('/:id', async (req, res) => {
  try {
    const deletedTask = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id
    })

    if (!deletedTask) {
      return res.status(404).json({ message: 'Task not found' })
    }

    res.json({ message: 'Task deleted successfully' })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

module.exports = router