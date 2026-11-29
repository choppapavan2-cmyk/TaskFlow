const protect = require('./middleware/authMiddleware')
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const app = express()

app.use(cors({
  origin: 'https://task-flow-eight-self.vercel.app',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())
app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/tasks', protect, require('./routes/taskRoutes'))
console.log('AUTH ROUTES LOADED')
// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected Successfully!'))
  .catch(err => console.log('MongoDB Connection Error:', err))

app.get('/', (req, res) => {
  res.send('TaskFlow Backend is Running!')
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
