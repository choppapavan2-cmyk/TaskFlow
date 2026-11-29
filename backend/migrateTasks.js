const mongoose = require('mongoose')
require('dotenv').config()

const Task = require('./models/Task')

const USER_ID = '6b0bb61de8462aa749827279'

async function migrateTasks() {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    const result = await Task.updateMany(
      { owner: { $exists: false } },
      { $set: { owner: USER_ID } }
    )

    console.log('Tasks assigned:', result.modifiedCount)
  } catch (error) {
    console.error('Migration error:', error.message)
  } finally {
    await mongoose.disconnect()
  }
}

migrateTasks()