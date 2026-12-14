import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/api.js';
import { getGeminiConfigInfo } from './geminiClient.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api', apiRouter);

app.listen(PORT, () => {
  const config = getGeminiConfigInfo();
  console.log(`====================================================`);
  console.log(`HablaQuest Backend running on http://localhost:${PORT}`);
  console.log(`Auth Mode : ${config.authMode}`);
  console.log(`AI Model  : ${config.model}`);
  if (config.project) {
    console.log(`GCP Proj  : ${config.project} (${config.location})`);
  }
  console.log(`====================================================`);
});
