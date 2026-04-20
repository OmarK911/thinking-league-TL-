import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`\n🧠  Thinking League Server`);
  console.log(`    Running  : http://localhost:${PORT}`);
  console.log(`    OpenAI   : ${process.env.OPENAI_API_KEY ? '✓ configured' : '⚠  missing — fallbacks active'}`);
  console.log(`    JWT      : ${process.env.JWT_SECRET ? '✓ configured' : '⚠  using default secret'}\n`);
});
