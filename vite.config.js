import react from '@vitejs/plugin-react';
import contactHandler from './api/contact.js';
import knowledgeHandler from './api/knowledge.js';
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

function localKnowledgeApi() {
  return {
    name: 'local-knowledge-api',
    configureServer(server) {
      server.middlewares.use('/api/knowledge', async (req, res) => {
        if (req.method === 'POST') {
          const chunks = [];
          let bodySize = 0;
          for await (const chunk of req) {
            bodySize += chunk.length;
            if (bodySize <= 16 * 1024) chunks.push(chunk);
          }
          if (bodySize > 16 * 1024) {
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'The knowledge request is too large.' }));
            return;
          }
          try {
            req.body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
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
          await knowledgeHandler(req, res);
        } catch (error) {
          console.error('Local knowledge API error:', error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Knowledge extraction failed.' }));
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
  if (!process.env.ZEE_OWNER_PASSWORD && env.ZEE_OWNER_PASSWORD) {
    process.env.ZEE_OWNER_PASSWORD = env.ZEE_OWNER_PASSWORD;
  }
  return {
    plugins: [react(), localContactApi(), localKnowledgeApi()],
    server: {
      port: Number(env.PORT) || 5173,
    },
  };
});
