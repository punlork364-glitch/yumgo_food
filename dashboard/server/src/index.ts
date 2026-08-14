// server/src/index.ts
import express from 'express';
import dotenv from 'dotenv';
import ticketsRouter from './routes/tickets';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use('/api/tickets', ticketsRouter);

app.listen(PORT, () => {
  console.log(`Dashboard API server listening on http://localhost:${PORT}`);
});
