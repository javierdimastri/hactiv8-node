import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = 'gemini-3.5-flash';

app.use(express.json());

app.post('/generate-text', async (req, res) => {
  const { prompt } = req.body;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt
    });

    res.status(200).json({ result: response.text });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
});

const DEFAULT_PROMPTS = {
  image: 'Tolong jelaskan gambar berikut.',
  audio: 'Tolong buatkan transkrip dari rekaman berikut.',
  application: 'Tolong buat ringkasan dari dokumen berikut.',
  text: 'Tolong buat ringkasan dari dokumen berikut.'
};

app.post('/generate-from-file', upload.any(), async (req, res) => {
  const file = req.files && req.files[0];
  if (!file) {
    return res.status(400).json({ message: "No file uploaded. Please upload a file." });
  }

  const { prompt } = req.body;
  const base64File = file.buffer.toString('base64');
  const mimeType = file.mimetype;

  try {
    const mainType = mimeType.split('/')[0];
    const filePrompt = prompt ?? DEFAULT_PROMPTS[mainType];

    const contents = [];
    if (filePrompt) {
      contents.push({ text: filePrompt, type: 'text' });
    }
    contents.push({ inlineData: { data: base64File, mimeType } });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: contents,
    });

    res.status(200).json({ result: response.text });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: e.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));
