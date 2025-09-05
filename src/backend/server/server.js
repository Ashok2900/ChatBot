import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import { Server as IOServer } from 'socket.io';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);
const io = new IOServer(httpServer, { cors: { origin: '*' } });

const conversations = {}; // { conversationId: [ { role: 'user'|'assistant', content: '...' } ] }

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);

  socket.on('start_chat', async ({ prompt, hasFileOrVoice = false, conversationId, history }) => {
    try {

      if (!conversations[conversationId]) {
        conversations[conversationId] = [];
      }

      if (Array.isArray(history) && history.length > 0 && conversations[conversationId].length === 0) {
        conversations[conversationId] = history;
      }

     conversations[conversationId].push({ role: 'user', content: prompt });

      const endpoint = hasFileOrVoice
        ? 'https://api.groq.com/openai/v1/responses'
        : 'https://api.groq.com/openai/v1/chat/completions';

      const payload = hasFileOrVoice
        ? {
            model: 'llama3-8b-8192',
            input: prompt,
            temperature: 0.7,
            stream: true
          }
        : {
            model: 'llama3-8b-8192',
            messages: conversations[conversationId],
            temperature: 0.7,
            stream: true
          };

      const groqRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!groqRes.ok || !groqRes.body) {
        socket.emit('error', { conversationId, message: 'Groq API error' });
        return;
      }

      let buffer = '';
      let assistantResponse = ''; // To store the full AI reply for memory

      groqRes.body.on('data', (chunk) => {
        buffer += chunk.toString();
        const parts = buffer.split('\n\n');
        buffer = parts.pop(); // save incomplete piece

        for (const part of parts) {
          if (part.startsWith('data: ')) {
            const data = part.replace(/^data: /, '');
            if (data === '[DONE]') {

              conversations[conversationId].push({
                role: 'assistant',
                content: assistantResponse
              });
              socket.emit('done', { conversationId });
              return;
            }
            try {
              const json = JSON.parse(data);
              const delta = json?.choices?.[0]?.delta?.content;
              if (delta) {
                assistantResponse += delta;
                socket.emit('partial', { conversationId, chunk: delta });
              }
            } catch (err) {
              console.error('JSON parse error', err);
            }
          }
        }
      });

      groqRes.body.on('end', () => {

        if (assistantResponse.trim()) {
          conversations[conversationId].push({
            role: 'assistant',
            content: assistantResponse
          });
        }
        socket.emit('done', { conversationId });
      });

    } catch (err) {
      socket.emit('error', { conversationId, message: err.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server streaming on http://0.0.0.0:${PORT}`);
});
