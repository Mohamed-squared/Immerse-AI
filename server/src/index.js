import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.js';

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: '*' // In production, you should restrict this to your extension's ID
}));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.send('Immerse-AI Server is running!');
});

app.use('/api', apiRoutes);


// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});


// Start Server
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
