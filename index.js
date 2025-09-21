const express = require('express');
const fs = require('fs');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;

// Middleware to parse JSON requests and enable CORS
app.use(express.json());
app.use(cors());

// Serve static files from the 'public' folder
app.use(express.static('public'));

// Load and save tasks to a JSON file
const loadTasks = () => {
  try {
    const data = fs.readFileSync('tasks.json', 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
};

const saveTasks = () => {
  fs.writeFileSync('tasks.json', JSON.stringify(tasks, null, 2));
};

let tasks = loadTasks();

// RESTful Endpoints

// GET: Retrieve all tasks
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

// GET: Retrieve a single task by ID
app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json(task);
});

// POST: Create a new task
app.post('/api/tasks', (req, res) => {
  if (!req.body.title) {
    return res.status(400).json({ message: 'Title is required' });
  }
  const task = {
    id: tasks.length + 1,
    title: req.body.title,
    completed: req.body.completed || false
  };
  tasks.push(task);
  saveTasks();
  res.status(201).json(task);
});

// PUT: Update a task by ID (for completion status)
app.put('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found' });
  task.title = req.body.title || task.title; // Allow title update here too, but we'll use PATCH for clarity
  task.completed = req.body.completed !== undefined ? req.body.completed : task.completed;
  saveTasks();
  res.json(task);
});

// PATCH: Edit a task's title by ID
app.patch('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (!req.body.title) return res.status(400).json({ message: 'New title is required' });
  task.title = req.body.title;
  saveTasks();
  res.json(task);
});

// DELETE: Delete a task by ID
app.delete('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === parseInt(req.params.id));
  if (taskIndex === -1) return res.status(404).json({ message: 'Task not found' });
  tasks.splice(taskIndex, 1);
  saveTasks();
  res.status(204).send();
});

// Optional: Add a root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Task API!' });
});

// Catch-all for undefined routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start the server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});