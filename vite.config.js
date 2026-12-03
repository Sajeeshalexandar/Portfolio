import react from '@vitejs/plugin-react';
import assistantHandler from './api/assistant.js';
import contactHandler from './api/contact.js';
import { defineConfig, loadEnv } from 'vite';

function localContactApi() {
  return {
    name: 'local-contact-api',
    configureServer(server) {
      server.middlewares.use('/api/contact', async (req, res) => {
        if (req.method === 'POST') {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);

          try {
            req.body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, message: 'Invalid JSON request body.' }));
            return;
          }
        }

        res.status = (statusCode) => {
          res.statusCode = statusCode;
          return res;
        };
        res.json = (data) => {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
          return res;
        };

        try {
          await contactHandler(req, res);
        } catch (error) {
          console.error('Local contact API error:', error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, message: 'An error occurred while sending your message.' }));
          } else {
            res.destroy(error);
          }
        }
      });
    },
  };
}

function localAssistantApi() {
  return {
    name: 'local-portfolio-assistant-api',
    configureServer(server) {
      server.middlewares.use('/api/assistant', async (req, res) => {
        if (req.method === 'POST') {
          const chunks = [];
          let bodySize = 0;
          const maxBodySize = 48 * 1024;

          for await (const chunk of req) {
            bodySize += chunk.length;
            if (bodySize <= maxBodySize) chunks.push(chunk);
          }

          if (bodySize > maxBodySize) {
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Your request is too large. Please shorten your message.' }));
            return;
          }

          try {
            req.body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Please send a valid portfolio question.' }));
            return;
          }
        }

        res.status = (statusCode) => {
          res.statusCode = statusCode;
          return res;
        };
        res.json = (data) => {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
          return res;
        };

        try {
          await assistantHandler(req, res);
        } catch (error) {
          console.error('Local portfolio assistant API error:', error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'The assistant could not respond right now.' }));
          } else {
            res.destroy(error);
          }
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (!process.env.EMAIL_USER && env.EMAIL_USER) process.env.EMAIL_USER = env.EMAIL_USER;
  if (!process.env.EMAIL_PASS && env.EMAIL_PASS) process.env.EMAIL_PASS = env.EMAIL_PASS;
  if (!process.env.OPENAI_API_KEY && env.OPENAI_API_KEY) process.env.OPENAI_API_KEY = env.OPENAI_API_KEY;
  if (!process.env.PORTFOLIO_AI_MODEL && env.PORTFOLIO_AI_MODEL) {
    process.env.PORTFOLIO_AI_MODEL = env.PORTFOLIO_AI_MODEL;
  }

  return {
    plugins: [react(), localContactApi(), localAssistantApi()],
    server: {
      port: Number(env.PORT) || 5173,
    },
  };
});
