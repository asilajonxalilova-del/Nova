import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const UPLOADS_ROOT = IS_SERVERLESS
  ? path.resolve('/tmp', 'nova-uploads')
  : path.resolve(__dirname, 'uploads');
const BOOKS_DIR = path.resolve(UPLOADS_ROOT, 'books');
const GAMES_DIR = path.resolve(UPLOADS_ROOT, 'games');
const ADMIN_HASH_FILE = path.resolve(UPLOADS_ROOT, '.admin-auth.json');

function ensureStorageReady() {
  fs.mkdirSync(BOOKS_DIR, { recursive: true });
  fs.mkdirSync(GAMES_DIR, { recursive: true });

  // Ensure built-in sample HTML5 game exists in uploads/games/nova_bilim_xotira
  const SAMPLE_GAME_DIR = path.resolve(GAMES_DIR, 'nova_bilim_xotira');
  if (!fs.existsSync(path.resolve(SAMPLE_GAME_DIR, 'index.html'))) {
    fs.mkdirSync(SAMPLE_GAME_DIR, { recursive: true });
    fs.writeFileSync(
      path.resolve(SAMPLE_GAME_DIR, 'index.html'),
    `<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Bilim Juftliklari — NOVA O'yin</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
  body { background: #0f172a; color: #f8fafc; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
  .wrap { width: 100%; max-width: 560px; background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 24px; }
  .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; gap: 12px; }
  h1 { font-size: 20px; color: #38bdf8; }
  .stats { font-size: 14px; color: #cbd5e1; font-variant-numeric: tabular-nums; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .card { aspect-ratio: 1; border-radius: 10px; border: 1px solid #475569; background: #0f172a; color: #f8fafc; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; text-align: center; padding: 6px; transition: transform .15s, background .15s; }
  .card:hover { transform: translateY(-2px); border-color: #38bdf8; }
  .card.open { background: #0284c7; border-color: #38bdf8; }
  .card.matched { background: #059669; border-color: #34d399; cursor: default; }
  .btn { margin-top: 18px; width: 100%; padding: 10px 16px; border: none; border-radius: 10px; background: #0284c7; color: #fff; font-weight: 600; cursor: pointer; }
  .btn:hover { background: #0369a1; }
  .msg { margin-top: 12px; text-align: center; font-size: 14px; color: #34d399; min-height: 20px; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <h1>Tarixiy Juftliklar</h1>
      <div class="stats">Urinishlar: <span id="moves">0</span> | Topildi: <span id="found">0</span>/6</div>
    </div>
    <div class="grid" id="grid"></div>
    <div class="msg" id="msg"></div>
    <button class="btn" id="resetBtn">Qayta boshlash</button>
  </div>
<script>
  const pairs = [
    ['Amir Temur', '1336-yil'],
    ['Mirzo Ulug‘bek', 'Rasadxona'],
    ['Alisher Navoiy', 'Xamsa'],
    ['Ibn Sino', 'Tib qonunlari'],
    ['Al-Xorazmiy', 'Algebra'],
    ['Beruniy', 'Hindiston']
  ];
  let cards = [], flipped = [], matchedCount = 0, moves = 0, lock = false;
  const gridEl = document.getElementById('grid');
  const movesEl = document.getElementById('moves');
  const foundEl = document.getElementById('found');
  const msgEl = document.getElementById('msg');

  function init() {
    cards = [];
    pairs.forEach((p, idx) => {
      cards.push({ id: idx, text: p[0] });
      cards.push({ id: idx, text: p[1] });
    });
    cards.sort(() => Math.random() - 0.5);
    flipped = []; matchedCount = 0; moves = 0; lock = false;
    movesEl.textContent = '0'; foundEl.textContent = '0'; msgEl.textContent = '';
    gridEl.innerHTML = '';
    cards.forEach((c, i) => {
      const btn = document.createElement('button');
      btn.className = 'card';
      btn.textContent = '?';
      btn.onclick = () => flip(i, btn);
      gridEl.appendChild(btn);
    });
  }

  function flip(i, el) {
    if (lock || el.classList.contains('open') || el.classList.contains('matched')) return;
    el.classList.add('open');
    el.textContent = cards[i].text;
    flipped.push({ i, el });
    if (flipped.length === 2) {
      moves++; movesEl.textContent = String(moves);
      const [a, b] = flipped;
      if (cards[a.i].id === cards[b.i].id) {
        a.el.classList.remove('open'); b.el.classList.remove('open');
        a.el.classList.add('matched'); b.el.classList.add('matched');
        matchedCount++; foundEl.textContent = String(matchedCount);
        flipped = [];
        if (matchedCount === pairs.length) {
          msgEl.textContent = 'Tabriklaymiz! Barcha juftliklar ' + moves + ' urinishda topildi.';
        }
      } else {
        lock = true;
        setTimeout(() => {
          a.el.classList.remove('open'); b.el.classList.remove('open');
          a.el.textContent = '?'; b.el.textContent = '?';
          flipped = []; lock = false;
        }, 700);
      }
    }
  }
  document.getElementById('resetBtn').onclick = init;
  init();
</script>
</body>
</html>`,
      'utf-8'
    );
  }
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('API_KEY_INVALID: GEMINI_API_KEY is not configured');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isSafeSegment(seg: string): boolean {
  return /^[a-zA-Z0-9._-]+$/.test(seg) && !seg.includes('..');
}

function confinePath(baseDir: string, targetRel: string): string | null {
  const resolved = path.resolve(baseDir, targetRel);
  if (resolved !== baseDir && !resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

// --- Admin Auth Helpers ---
interface StoredAdminHash {
  salt: string;
  hash: string;
}

function readStoredAdminHash(): StoredAdminHash | null {
  try {
    if (!fs.existsSync(ADMIN_HASH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_HASH_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (typeof parsed?.salt === 'string' && typeof parsed?.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function verifyPasscode(passcode: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readStoredAdminHash();
  if (!stored) return false;
  const derived = crypto.scryptSync(passcode, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    return parsed?.role === 'admin' && typeof parsed?.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: "Administrator ruxsati talab qilinadi." });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(403).json({ error: "Administrator sessiyasi yaroqsiz yoki muddati tugagan." });
    return;
  }
  next();
}

// --- Chess Online Room State (Architecture Ready for Multi-Device Play) ---
interface ChessOnlineRoom {
  code: string;
  fenState: unknown;
  moves: string[];
  turn: 'w' | 'b';
  players: { white?: string; black?: string };
  updatedAt: number;
}
const chessRooms = new Map<string, ChessOnlineRoom>();

function extractGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        "Ushbu model uchun kvota cheklangan yoki to'lov yoqilgan Gemini API kaliti talab qilinadi. Sozlamalar > Sirlar bo'limini tekshiring.",
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('400')) {
    return {
      status: 400,
      message:
        "Gemini API kaliti yaroqsiz yoki ruxsat etilmagan. Sozlamalar > Sirlar bo'limida API kalitini tekshiring.",
    };
  }
  return {
    status: 500,
    message: "Sun'iy intellekt xizmati bilan bog'lanishda xatolik yuz berdi. Birozdan so'ng qayta urinib ko'ring.",
  };
}

export function createExpressApp() {
  ensureStorageReady();
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  // --- Admin Auth Endpoints ---
  app.get('/api/admin/status', (_req, res) => {
    const hasEnv = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const stored = readStoredAdminHash();
    res.json({
      configured: hasEnv || Boolean(stored),
      needsBootstrap: !hasEnv && !stored,
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim() || readStoredAdminHash()) {
      res.status(409).json({ error: "Administrator paroli allaqachon o'rnatilgan." });
      return;
    }
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || passcode.trim().length < 8) {
      res.status(400).json({ error: "Parol kamida 8 ta belgidan iborat bo'lishi kerak." });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode.trim(), salt, 64).toString('hex');
    fs.writeFileSync(ADMIN_HASH_FILE, JSON.stringify({ salt, hash }), { flag: 'wx' });
    res.json({ token: signAdminToken() });
  });

  app.post('/api/admin/login', (req, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || !passcode.trim()) {
      res.status(400).json({ error: "Administrator parolini kiriting." });
      return;
    }
    if (!verifyPasscode(passcode.trim())) {
      res.status(401).json({ error: "Administrator paroli noto'g'ri." });
      return;
    }
    res.json({ token: signAdminToken() });
  });

  app.get('/api/admin/verify', requireAdminToken, (_req, res) => {
    res.json({ valid: true });
  });

  // --- File Upload & Sandboxed Hosting ---
  app.post('/api/upload/pdf', requireAdminToken, (req, res) => {
    try {
      const { fileName, base64Data } = req.body ?? {};
      if (typeof fileName !== 'string' || typeof base64Data !== 'string') {
        res.status(400).json({ error: "PDF fayl nomi va ma'lumoti yuborilishi shart." });
        return;
      }
      const cleanName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
      if (!cleanName.toLowerCase().endsWith('.pdf')) {
        res.status(400).json({ error: "Faqat PDF formatidagi fayllar qabul qilinadi." });
        return;
      }
      const id = `${Date.now()}_${cleanName}`;
      const target = confinePath(BOOKS_DIR, id);
      if (!target) {
        res.status(400).json({ error: "Yaroqsiz fayl yo'li." });
        return;
      }
      const base64Clean = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
      const buffer = Buffer.from(base64Clean, 'base64');
      if (buffer.length > 20 * 1024 * 1024) {
        res.status(413).json({ error: "PDF fayl hajmi 20 MB dan oshmasligi kerak." });
        return;
      }
      fs.writeFileSync(target, buffer);
      res.json({ pdfUrl: `/api/files/books/${encodeURIComponent(id)}` });
    } catch {
      res.status(500).json({ error: "PDF faylni saqlashda xatolik yuz berdi." });
    }
  });

  app.get('/api/files/books/:fileId', (req, res) => {
    const fileId = req.params.fileId;
    if (!isSafeSegment(fileId)) {
      res.status(400).json({ error: "Yaroqsiz fayl identifikatori." });
      return;
    }
    const target = confinePath(BOOKS_DIR, fileId);
    if (!target || !fs.existsSync(target)) {
      res.status(404).json({ error: "Kitob fayli topilmadi." });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(target);
  });

  app.post('/api/upload/game', requireAdminToken, (req, res) => {
    try {
      const { slug, files } = req.body ?? {};
      if (typeof slug !== 'string' || !Array.isArray(files) || files.length === 0) {
        res.status(400).json({ error: "O'yin identifikatori va fayllari yuborilishi shart." });
        return;
      }
      const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || `game_${Date.now()}`;
      const gameId = `${safeSlug}_${Date.now()}`;
      const gameDir = confinePath(GAMES_DIR, gameId);
      if (!gameDir) {
        res.status(400).json({ error: "Yaroqsiz o'yin papkasi." });
        return;
      }
      fs.mkdirSync(gameDir, { recursive: true });
      let hasIndex = false;
      for (const f of files) {
        if (typeof f?.name !== 'string' || typeof f?.content !== 'string') continue;
        const relName = f.name.replace(/\\/g, '/').replace(/^\/+/, '');
        if (relName.includes('..') || !relName) continue;
        const dest = confinePath(gameDir, relName);
        if (!dest) continue;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        if (f.encoding === 'base64') {
          const clean = f.content.includes(',') ? f.content.split(',')[1] : f.content;
          fs.writeFileSync(dest, Buffer.from(clean, 'base64'));
        } else {
          fs.writeFileSync(dest, f.content, 'utf-8');
        }
        if (relName.toLowerCase() === 'index.html') {
          hasIndex = true;
        }
      }
      if (!hasIndex) {
        fs.rmSync(gameDir, { recursive: true, force: true });
        res.status(400).json({ error: "Yuklanayotgan o'yin tarkibida index.html fayli bo'lishi shart." });
        return;
      }
      res.json({
        gameId,
        entryUrl: `/play-game/${encodeURIComponent(gameId)}/index.html`,
      });
    } catch {
      res.status(500).json({ error: "HTML o'yinni saqlashda xatolik yuz berdi." });
    }
  });

  app.delete('/api/admin/games/:gameId', requireAdminToken, (req, res) => {
    const gameId = req.params.gameId;
    if (!isSafeSegment(gameId)) {
      res.status(400).json({ error: "Yaroqsiz o'yin identifikatori." });
      return;
    }
    const target = confinePath(GAMES_DIR, gameId);
    if (target && fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
    }
    res.json({ deleted: true });
  });

  // Serve uploaded HTML5 games strictly sandboxed
  app.use('/play-game/:gameId', (req, res) => {
    const gameId = req.params.gameId;
    if (!isSafeSegment(gameId)) {
      res.status(400).send('Yaroqsiz oʻyin manzili.');
      return;
    }
    const gameDir = confinePath(GAMES_DIR, gameId);
    if (!gameDir || !fs.existsSync(gameDir)) {
      res.status(404).send('Oʻyin topilmadi.');
      return;
    }
    const relPath = req.path === '/' ? 'index.html' : req.path.replace(/^\/+/, '');
    const targetFile = confinePath(gameDir, relPath);
    if (!targetFile || !fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
      res.status(404).send('Fayl topilmadi.');
      return;
    }
    res.setHeader('Content-Security-Policy', 'sandbox allow-scripts allow-pointer-lock;');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(targetFile);
  });

  // --- Gemini AI Endpoints ---
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { messages, subject } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "Xabarlar ro'yxati bo'sh bo'lmasligi kerak." });
        return;
      }
      const subjectContext =
        subject === 'ona_tili'
          ? "Foydalanuvchi hozir Ona tili bo'limida (grammatika, imlo, punktuatsiya, leksikologiya, sintaksis, DTM va Milliy sertifikat)."
          : subject === 'tarix'
            ? "Foydalanuvchi hozir Tarix bo'limida (O'zbekiston tarixi, Jahon tarixi, tarixiy shaxslar va sanalar)."
            : subject === 'ingliz_tili'
              ? "Foydalanuvchi hozir Ingliz tili bo'limida (IELTS Reading/Listening/Writing/Speaking va CEFR A1-C1)."
              : subject === 'sat'
                ? "Foydalanuvchi hozir Digital SAT bo'limida (Reading & Writing, Standard English Conventions, Algebra, Quadratics, Geometry & Data Analysis)."
                : "Foydalanuvchi NOVA ta'lim platformasining umumiy bo'limida.";

      const systemInstruction = `Sen NOVA ta'lim platformasining professional o'zbek tilidagi o'qituvchisi va bilim ustozisan ("NOVA AI Ustoz").
${subjectContext}
Qoidalar:
- Faqat o'zbek tilida, aniq, samimiy va ilmiy asoslangan tarzda javob ber (ingliz tili va SAT mashqlarida inglizcha misollar va matematik formulalarni o'zbekcha tushuntirish bilan ber).
- Javoblarni ixcham, tushunarli va o'quvchi uchun foydali qilib tuz.
- Agar foydalanuvchi DTM, Milliy sertifikat, Tarix, IELTS/CEFR yoki Digital SAT mavzusida savol bersa, misollar va qoidalar bilan tushuntir.`;

      const chatHistory = messages.slice(0, -1).map((m: { role: string; text: string }) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.text ?? '') }],
      }));
      const lastMessage = String(messages[messages.length - 1]?.text ?? '').trim();
      if (!lastMessage) {
        res.status(400).json({ error: "Savol matnini kiriting." });
        return;
      }

      const ai = getAiClient();
      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        history: chatHistory,
        config: { systemInstruction },
      });

      const response = await chat.sendMessage({ message: lastMessage });
      res.json({ reply: response.text || "Javob olinmadi, qayta urinib ko'ring." });
    } catch (error) {
      const mapped = extractGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/analyze', async (req, res) => {
    try {
      const { taskType, payload } = req.body ?? {};
      if (!taskType || !payload) {
        res.status(400).json({ error: "Tahlil turi va ma'lumotlar yuborilishi shart." });
        return;
      }

      const ai = getAiClient();

      if (taskType === 'explain_mistake') {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: `Savol: ${payload.question}\nFoydalanuvchi tanlagan javob: ${payload.userAnswer}\nTo'g'ri javob: ${payload.correctAnswer}\nQisqa izoh: ${payload.baseExplanation}\n\nNima uchun to'g'ri javob aynan shu ekanini va xato nimada bo'lganini o'zbek tilida 3-4 jumlada aniq tushuntirib ber.`,
        });
        res.json({ result: response.text ?? '' });
        return;
      }

      if (taskType === 'writing_eval') {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `IELTS / CEFR Writing topshirig'i: "${payload.prompt}"\n\nO'quvchi inshosi:\n"${payload.essay}"\n\nVazifa:
1. Inshoni IELTS mezonlari bo'yicha tahlil qil (Task Achievement, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy).
2. Taxminiy darajani (masalan, B2 / Band 6.5) ko'rsat.
3. Kuchli tomonlari va tuzatish kerak bo'lgan 3 ta aniq xatoni misol bilan yoz.
4. Barcha tushuntirishlarni o'zbek tilida ber (inglizcha jumla misollarini asl holida keltir).`,
        });
        res.json({ result: response.text ?? '' });
        return;
      }

      if (taskType === 'speaking_feedback') {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `IELTS Speaking savoli: "${payload.prompt}"\nO'quvchining javob matni:\n"${payload.responseText}"\n\nJavobni ravonlik, lug'at boyligi va grammatika bo'yicha bahola hamda 2 ta yanada kuchliroq C1 darajadagi muqobil jumla taklif qil. Tushuntirish o'zbek tilida bo'lsin.`,
        });
        res.json({ result: response.text ?? '' });
        return;
      }

      if (taskType === 'history_insight') {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Tarixiy mavzu: "${payload.topic}". O'quvchilar va abituriyentlar uchun ushbu mavzu bo'yicha asosiy sanalar, shaxslar va sabab-oqibat bog'liqligini o'zbek tilida tizimli ravishda qisqacha yoritib ber.`,
        });
        res.json({ result: response.text ?? '' });
        return;
      }

      res.status(400).json({ error: "Noma'lum tahlil turi." });
    } catch (error) {
      const mapped = extractGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/animate-image', async (req, res) => {
    try {
      const { imageBase64, mimeType, prompt, aspectRatio } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || !imageBase64) {
        res.status(400).json({ error: "Tasvir yuklanishi shart." });
        return;
      }
      const ratio: '16:9' | '9:16' = aspectRatio === '9:16' ? '9:16' : '16:9';
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const safeMime = typeof mimeType === 'string' && mimeType.startsWith('image/') ? mimeType : 'image/png';
      const motionPrompt =
        typeof prompt === 'string' && prompt.trim()
          ? prompt.trim()
          : 'Subtle cinematic camera motion bringing this educational historical illustration to life.';

      const ai = getAiClient();
      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: [
            {
              type: 'image',
              mime_type: safeMime,
              data: cleanBase64,
            },
            {
              type: 'text',
              text: motionPrompt,
            },
          ],
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: ratio,
          },
        },
        { timeout: 300000 }
      );

      const videoPart = interaction.output_video;
      if (videoPart?.data) {
        const videoMime = videoPart.mime_type || 'video/mp4';
        res.json({ videoUrl: `data:${videoMime};base64,${videoPart.data}` });
        return;
      }
      if (videoPart?.uri) {
        res.json({ videoUrl: videoPart.uri });
        return;
      }
      res.status(500).json({ error: "Video yaratish natijasi bo'sh qaytdi." });
    } catch (error) {
      const mapped = extractGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // --- Telegram Bot & Mini App Integration ---
  interface TgQuestion {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }

  const TG_DAILY_BANK: Record<'ona_tili' | 'tarix', TgQuestion> = {
    ona_tili: {
      prompt: "📘 Kunlik Ona tili savoli:\nQaysi qatordagi barcha so'zlarda imlo xatosiga yo'l qo'yilmagan?",
      options: [
        "muvaffaqiyat, taassurot, mas'uliyat",
        "muvofaqiyat, taasurot, ma'suliyat",
        "muvaffaqiyat, ta'surot, mas'uliyat",
        "muvaffaqqiyat, taassurot, masuliyat",
      ],
      correctIndex: 0,
      explanation:
        "O'zbek tilining imlo qoidalariga ko'ra «muvaffaqiyat» (ikki f), «taassurot» (ikki s) va «mas'uliyat» (s dan keyin tutuq belgisi) tarzida yoziladi.",
    },
    tarix: {
      prompt: "🏛 Kunlik Tarix savoli:\nMirzo Ulug'bekning mashhur «Ziji jadidi Ko'ragoniy» asari qaysi fanga bag'ishlangan?",
      options: [
        'Tibbiyot va kimyo',
        'Astronomiya va matematika',
        'Tarix va huquqshunoslik',
        'Geografiya va meʼmorchilik',
      ],
      correctIndex: 1,
      explanation:
        "«Ziji jadidi Ko'ragoniy» XV asrda Samarqand rasadxonasida yaratilgan astronomik jadval bo'lib, unda 1018 ta yulduzning koordinatalari aniq keltirilgan.",
    },
  };

  const TG_QUIZ_BANK: Record<
    'ona_tili' | 'tarix' | 'ingliz_tili' | 'sat',
    { label: string; items: TgQuestion[] }
  > = {
    ona_tili: {
      label: '📘 Ona tili',
      items: [
        {
          prompt: "Qaysi so'zda tovush tushishi hodisasi yuz bergan?",
          options: ['uyimda', 'shahrimiz', 'kitobingiz', 'maktabgacha'],
          correctIndex: 1,
          explanation: "«Shahar» so'ziga -imiz egalik qo'shimchasi qo'shilganda ikkinchi «a» unlisi tushadi: shahrimiz.",
        },
        {
          prompt: "Qaysi qatorda faqat o'zlashma so'zlar berilgan?",
          options: ['daryo, quyosh, osmon', 'maktab, daftar, qalam', "tog', dala, buloq", "yurak, ko'z, qo'l"],
          correctIndex: 1,
          explanation: "«Maktab», «daftar» va «qalam» arab tilidan o'zlashgan so'zlardir.",
        },
        {
          prompt: "«Til — millatning ruhiy ko'zgusi.» Gapda tire qo'yilish sababi nima?",
          options: [
            "Undalma ajratilgan",
            "Ega va kesim bosh kelishikdagi ot bo'lib, bog'lama tushirilgan",
            "Uyushiq bo'laklar bor",
            "Kirish so'z ajratilgan",
          ],
          correctIndex: 1,
          explanation: "Ega va ot-kesim orasida -dir bog'lamasi tushib qolganda tire qo'yiladi.",
        },
      ],
    },
    tarix: {
      label: '🏛 Tarix',
      items: [
        {
          prompt: "Amir Temur qaysi yili Movarounnahrning oliy hukmdori deb eʼlon qilingan?",
          options: ['1336-yil', '1365-yil', '1370-yil', '1395-yil'],
          correctIndex: 2,
          explanation: "1370-yil aprel oyida Balx qurultoyida Amir Temur Movarounnahr hukmdori deb eʼlon qilindi.",
        },
        {
          prompt: "O'zbekiston Respublikasi qachon BMTga a'zo bo'lgan?",
          options: ['1991-yil 31-avgust', '1992-yil 2-mart', '1992-yil 8-dekabr', '1994-yil 1-iyul'],
          correctIndex: 1,
          explanation: "O'zbekiston 1992-yil 2-mart kuni Birlashgan Millatlar Tashkilotiga to'la huquqli a'zo bo'ldi.",
        },
        {
          prompt: "Yevropada bosma dastgohni XV asr o'rtalarida kim ixtiro qilgan?",
          options: ['Iogann Gutenberg', 'Leonardo da Vinchi', 'Galileo Galiley', 'Nikolay Kopernik'],
          correctIndex: 0,
          explanation: "Nemis ixtirochisi Iogann Gutenberg 1440–1450-yillarda harakatlanuvchi metall harfli bosma dastgohni yaratdi.",
        },
      ],
    },
    ingliz_tili: {
      label: '🇬🇧 Ingliz tili',
      items: [
        {
          prompt: "A2–B1: «She ___ to Tashkent twice this year.»",
          options: ['has been', 'was going', 'is been', 'have gone'],
          correctIndex: 0,
          explanation: "«This year» va tajriba ma'nosi bilan Present Perfect («has been») ishlatiladi.",
        },
        {
          prompt: "B2 Inversion: «Hardly ___ the lecture started when the lights went out.»",
          options: ['had', 'did', 'has', 'was'],
          correctIndex: 0,
          explanation: "Inversiya qoidasi: «Hardly + had + S + V3 ... when + Past Simple».",
        },
        {
          prompt: "C1 Vocabulary: Choose the closest synonym to «ubiquitous».",
          options: ['rare', 'omnipresent (everywhere)', 'temporary', 'ambiguous'],
          correctIndex: 1,
          explanation: "«Ubiquitous» — «hamma joyda uchraydigan» (omnipresent) ma'nosini bildiradi.",
        },
      ],
    },
    sat: {
      label: '🎓 Digital SAT',
      items: [
        {
          prompt: "SAT Algebra: If 3x - 7 = 14, what is the value of 6x - 5?",
          options: ['37', '42', '29', '19'],
          correctIndex: 0,
          explanation: "3x = 21 → x = 7. Demak, 6(7) - 5 = 42 - 5 = 37.",
        },
        {
          prompt: "SAT Geometry: The sum of interior angles of a triangle is 180°. If two angles are 48° and 67°, what is the third angle?",
          options: ['55°', '65°', '75°', '85°'],
          correctIndex: 1,
          explanation: "180° - (48° + 67°) = 180° - 115° = 65°.",
        },
        {
          prompt: "SAT Grammar: «Neither the students nor the teacher ___ ready for the sudden change.»",
          options: ['were', 'was', 'are', 'have been'],
          correctIndex: 1,
          explanation: "«Neither A nor B» qurilmasida feʼl oʻziga yaqin ega («the teacher» — birlik) bilan moslashadi: «was».",
        },
      ],
    },
  };

  function resolvePublicAppUrl(req?: Request): string {
    const rawAppUrl = process.env.APP_URL?.trim();
    if (rawAppUrl && rawAppUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(rawAppUrl)) {
      return rawAppUrl.replace(/\/+$/, '');
    }
    const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
    if (vercelProd) {
      return `https://${vercelProd.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
    }
    const vercelUrl = process.env.VERCEL_URL?.trim();
    if (vercelUrl) {
      return `https://${vercelUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
    }
    if (req) {
      const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
      const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
      if (host) return `${proto}://${host}`;
    }
    return '';
  }

  function getTelegramSecret(): string {
    const explicit = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
    if (explicit) return explicit;
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!token) return '';
    return crypto.createHmac('sha256', 'nova-tg-webhook').update(token).digest('hex').slice(0, 32);
  }

  async function callTelegramApi(method: string, payload?: Record<string, unknown>) {
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!token) {
      throw new Error('TELEGRAM_BOT_TOKEN sozlanmagan.');
    }
    const resp = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const json = (await resp.json()) as { ok: boolean; result?: any; description?: string };
    if (!json.ok) {
      throw new Error(json.description || `Telegram API xatosi (${method})`);
    }
    return json.result;
  }

  function buildMainMiniAppKeyboard(baseUrl: string) {
    const isHttps = baseUrl.startsWith('https://');
    if (isHttps) {
      return {
        inline_keyboard: [
          [{ text: '🚀 NOVA Platformasini ochish', web_app: { url: baseUrl } }],
          [
            { text: '📘 Ona tili', web_app: { url: `${baseUrl}/?bolim=ona_tili` } },
            { text: '🏛 Tarix', web_app: { url: `${baseUrl}/?bolim=tarix` } },
          ],
          [
            { text: '🇬🇧 Ingliz tili', web_app: { url: `${baseUrl}/?bolim=ingliz_tili` } },
            { text: '🎓 Digital SAT', web_app: { url: `${baseUrl}/?bolim=sat` } },
          ],
          [
            { text: '♟ Shaxmat', web_app: { url: `${baseUrl}/?bolim=shaxmat` } },
            { text: '🎮 Oʻyinlar', web_app: { url: `${baseUrl}/?bolim=oyinlar` } },
          ],
          [
            { text: '📚 Kunlik savol', callback_data: 'daily:ona_tili' },
            { text: '🧠 Tezkor test', callback_data: 'menu:tests' },
          ],
        ],
      };
    }
    return {
      inline_keyboard: [
        [
          { text: '📚 Kunlik savol (Ona tili)', callback_data: 'daily:ona_tili' },
          { text: '🏛 Kunlik savol (Tarix)', callback_data: 'daily:tarix' },
        ],
        [{ text: '🧠 Tezkor test ishlash', callback_data: 'menu:tests' }],
      ],
    };
  }

  app.get('/api/telegram/status', async (req, res) => {
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const baseUrl = resolvePublicAppUrl(req);
    if (!token) {
      res.json({
        configured: false,
        botUsername: null,
        botName: null,
        webhookUrl: null,
        webAppUrl: baseUrl || null,
      });
      return;
    }
    try {
      const [me, wh] = await Promise.all([
        callTelegramApi('getMe'),
        callTelegramApi('getWebhookInfo'),
      ]);
      res.json({
        configured: true,
        botUsername: me?.username ? `@${me.username}` : null,
        botName: me?.first_name ?? 'NOVA Bot',
        webhookUrl: wh?.url || null,
        webAppUrl: baseUrl || null,
      });
    } catch (error) {
      res.status(502).json({
        configured: true,
        error: error instanceof Error ? error.message : 'Telegram bilan aloqa xatosi',
      });
    }
  });

  app.post('/api/telegram/sync-webhook', requireAdminToken, async (req, res) => {
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!token) {
      res.status(400).json({
        error: "Serverda TELEGRAM_BOT_TOKEN o'rnatilmagan. @BotFather tokenini Secrets yoki Vercel Environment Variables bo'limiga kiriting.",
      });
      return;
    }
    const baseUrl = resolvePublicAppUrl(req);
    if (!baseUrl.startsWith('https://')) {
      res.status(400).json({
        error: "Telegram Webhook va Mini App uchun ommaviy HTTPS manzil (masalan, vercel.app yoki Cloud Run URL) talab qilinadi.",
      });
      return;
    }
    try {
      const webhookUrl = `${baseUrl}/api/telegram/webhook`;
      const secret = getTelegramSecret();
      const me = await callTelegramApi('getMe');
      await callTelegramApi('setMyCommands', {
        commands: [
          { command: 'start', description: "NOVA platformasi va asosiy menyu" },
          { command: 'sayt', description: "NOVA Mini App'ni ochish" },
          { command: 'savol', description: "Kunlik Ona tili va Tarix savollari" },
          { command: 'test', description: "Telegram ichida tezkor test ishlash" },
          { command: 'yordam', description: "Bot imkoniyatlari haqida ma'lumot" },
        ],
      });
      await callTelegramApi('setChatMenuButton', {
        menu_button: {
          type: 'web_app',
          text: 'NOVA',
          web_app: { url: baseUrl },
        },
      });
      await callTelegramApi('setWebhook', {
        url: webhookUrl,
        secret_token: secret,
        allowed_updates: ['message', 'callback_query'],
      });
      res.json({
        ok: true,
        botUsername: me?.username ? `@${me.username}` : null,
        webhookUrl,
        webAppUrl: baseUrl,
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : "Telegram webhookni sozlashda xatolik.",
      });
    }
  });

  app.post('/api/telegram/webhook', async (req, res) => {
    const expectedSecret = getTelegramSecret();
    const receivedSecret = String(req.headers['x-telegram-bot-api-secret-token'] || '');
    if (expectedSecret && receivedSecret && expectedSecret !== receivedSecret) {
      res.status(403).json({ error: 'Ruxsat etilmagan Telegram webhook soʻrovi.' });
      return;
    }

    const update = req.body ?? {};
    const baseUrl = resolvePublicAppUrl(req);

    try {
      if (update.callback_query) {
        const cq = update.callback_query;
        const chatId = cq.message?.chat?.id;
        const messageId = cq.message?.message_id;
        const data = String(cq.data || '');

        if (!chatId || !messageId) {
          res.json({ ok: true });
          return;
        }

        if (data === 'menu:tests') {
          await callTelegramApi('answerCallbackQuery', { callback_query_id: cq.id });
          await callTelegramApi('sendMessage', {
            chat_id: chatId,
            text: "🧠 Qaysi fan bo'yicha tezkor test yechmoqchisiz?\n(Har bir fandan 20 tadan to'liq testlar NOVA Mini App ichida mavjud.)",
            reply_markup: {
              inline_keyboard: [
                [
                  { text: '📘 Ona tili', callback_data: 'quiz:ona_tili:0' },
                  { text: '🏛 Tarix', callback_data: 'quiz:tarix:0' },
                ],
                [
                  { text: '🇬🇧 Ingliz tili', callback_data: 'quiz:ingliz_tili:0' },
                  { text: '🎓 Digital SAT', callback_data: 'quiz:sat:0' },
                ],
              ],
            },
          });
          res.json({ ok: true });
          return;
        }

        if (data.startsWith('daily:')) {
          const subj = data.split(':')[1] === 'tarix' ? 'tarix' : 'ona_tili';
          const qItem = TG_DAILY_BANK[subj];
          await callTelegramApi('answerCallbackQuery', { callback_query_id: cq.id });
          const optionsText = qItem.options
            .map((opt, idx) => `${String.fromCharCode(65 + idx)}) ${opt}`)
            .join('\n');
          await callTelegramApi('sendMessage', {
            chat_id: chatId,
            text: `${qItem.prompt}\n\n${optionsText}`,
            reply_markup: {
              inline_keyboard: [
                qItem.options.map((_, idx) => ({
                  text: String.fromCharCode(65 + idx),
                  callback_data: `ans_daily:${subj}:${idx}`,
                })),
              ],
            },
          });
          res.json({ ok: true });
          return;
        }

        if (data.startsWith('ans_daily:')) {
          const [, subjRaw, idxRaw] = data.split(':');
          const subj = subjRaw === 'tarix' ? 'tarix' : 'ona_tili';
          const picked = Number(idxRaw);
          const qItem = TG_DAILY_BANK[subj];
          const isRight = picked === qItem.correctIndex;
          const rightLetter = String.fromCharCode(65 + qItem.correctIndex);

          await callTelegramApi('answerCallbackQuery', {
            callback_query_id: cq.id,
            text: isRight ? "✅ To'g'ri javob!" : `❌ Noto'g'ri. To'g'ri javob: ${rightLetter}`,
            show_alert: false,
          });

          const otherSubj = subj === 'ona_tili' ? 'tarix' : 'ona_tili';
          const nextRow: any[] = [
            {
              text: otherSubj === 'tarix' ? '🏛 Kunlik Tarix savoli' : '📘 Kunlik Ona tili savoli',
              callback_data: `daily:${otherSubj}`,
            },
            { text: '🧠 Tezkor test', callback_data: 'menu:tests' },
          ];
          const webRow: any[] = baseUrl.startsWith('https://')
            ? [[{ text: "🚀 NOVA'da davom ettirish", web_app: { url: baseUrl } }]]
            : [];

          await callTelegramApi('editMessageText', {
            chat_id: chatId,
            message_id: messageId,
            text: `${qItem.prompt}\n\n${isRight ? "✅ Barakalla! To'g'ri javob berdingiz." : `❌ Siz ${String.fromCharCode(65 + picked)} variantini tanladingiz. To'g'ri javob: ${rightLetter}) ${qItem.options[qItem.correctIndex]}`}\n\n💡 Izoh: ${qItem.explanation}`,
            reply_markup: {
              inline_keyboard: [nextRow, ...webRow],
            },
          });
          res.json({ ok: true });
          return;
        }

        if (data.startsWith('quiz:')) {
          const [, subjRaw, qIdxRaw] = data.split(':');
          const subj = (subjRaw in TG_QUIZ_BANK ? subjRaw : 'ona_tili') as keyof typeof TG_QUIZ_BANK;
          const bank = TG_QUIZ_BANK[subj];
          const qIdx = Math.max(0, Number(qIdxRaw) % bank.items.length);
          const qItem = bank.items[qIdx];
          await callTelegramApi('answerCallbackQuery', { callback_query_id: cq.id });

          const optionsText = qItem.options
            .map((opt, idx) => `${String.fromCharCode(65 + idx)}) ${opt}`)
            .join('\n');
          await callTelegramApi('sendMessage', {
            chat_id: chatId,
            text: `${bank.label} · Savol ${qIdx + 1}/${bank.items.length}\n\n${qItem.prompt}\n\n${optionsText}`,
            reply_markup: {
              inline_keyboard: [
                qItem.options.map((_, idx) => ({
                  text: String.fromCharCode(65 + idx),
                  callback_data: `ans_quiz:${subj}:${qIdx}:${idx}`,
                })),
              ],
            },
          });
          res.json({ ok: true });
          return;
        }

        if (data.startsWith('ans_quiz:')) {
          const [, subjRaw, qIdxRaw, optRaw] = data.split(':');
          const subj = (subjRaw in TG_QUIZ_BANK ? subjRaw : 'ona_tili') as keyof typeof TG_QUIZ_BANK;
          const bank = TG_QUIZ_BANK[subj];
          const qIdx = Math.max(0, Number(qIdxRaw) % bank.items.length);
          const picked = Number(optRaw);
          const qItem = bank.items[qIdx];
          const isRight = picked === qItem.correctIndex;
          const rightLetter = String.fromCharCode(65 + qItem.correctIndex);

          await callTelegramApi('answerCallbackQuery', {
            callback_query_id: cq.id,
            text: isRight ? "✅ To'g'ri!" : `❌ To'g'ri javob: ${rightLetter}`,
          });

          const nextIdx = qIdx + 1;
          const rows: any[][] = [];
          if (nextIdx < bank.items.length) {
            rows.push([{ text: 'Keyingi savol ➡️', callback_data: `quiz:${subj}:${nextIdx}` }]);
          } else {
            rows.push([{ text: '🔄 Boshqa fan tanlash', callback_data: 'menu:tests' }]);
          }
          if (baseUrl.startsWith('https://')) {
            rows.push([
              {
                text: `🚀 ${bank.label}: barcha 20 ta testni ochish`,
                web_app: { url: `${baseUrl}/?bolim=${subj}` },
              },
            ]);
          }

          await callTelegramApi('editMessageText', {
            chat_id: chatId,
            message_id: messageId,
            text: `${bank.label} · Savol ${qIdx + 1}/${bank.items.length}\n\n${qItem.prompt}\n\n${isRight ? "✅ To'g'ri javob!" : `❌ Siz ${String.fromCharCode(65 + picked)} variantini tanladingiz. To'g'ri javob: ${rightLetter}) ${qItem.options[qItem.correctIndex]}`}\n\n💡 Izoh: ${qItem.explanation}`,
            reply_markup: { inline_keyboard: rows },
          });
          res.json({ ok: true });
          return;
        }
      }

      const msg = update.message;
      const chatId = msg?.chat?.id;
      const text = typeof msg?.text === 'string' ? msg.text.trim() : '';
      if (!chatId || !text) {
        res.json({ ok: true });
        return;
      }

      const firstName = msg.from?.first_name ? `, ${msg.from.first_name}` : '';

      if (text.startsWith('/start') || text.startsWith('/sayt') || text.startsWith('/app')) {
        await callTelegramApi('sendMessage', {
          chat_id: chatId,
          text: `Assalomu alaykum${firstName}! 👋\n\n**NOVA — Bilim sari yangi olam!** ta'lim platformasining rasmiy Telegram botiga xush kelibsiz.\n\nBu yerda siz:\n• 📘 Ona tili, 🏛 Tarix, 🇬🇧 Ingliz tili va 🎓 SAT bo'yicha 80 ta testni yechishingiz,\n• 📚 7–11-sinflar PDF tarix qo'llanmalarini o'qishingiz,\n• ♟ Shaxmat va 🎮 20+ o'yinlarni o'ynashingiz,\n• 🤖 Menga istalgan savol yozib, **AI Ustoz**dan javob olishingiz mumkin!\n\nQuyidagi tugmalardan birini tanlang:`,
          parse_mode: 'Markdown',
          reply_markup: buildMainMiniAppKeyboard(baseUrl),
        });
        res.json({ ok: true });
        return;
      }

      if (text.startsWith('/savol')) {
        await callTelegramApi('sendMessage', {
          chat_id: chatId,
          text: "📚 Bugungi kunlik savol yo'nalishini tanlang:",
          reply_markup: {
            inline_keyboard: [
              [
                { text: '📘 Kunlik Ona tili', callback_data: 'daily:ona_tili' },
                { text: '🏛 Kunlik Tarix', callback_data: 'daily:tarix' },
              ],
            ],
          },
        });
        res.json({ ok: true });
        return;
      }

      if (text.startsWith('/test')) {
        await callTelegramApi('sendMessage', {
          chat_id: chatId,
          text: "🧠 Qaysi fan bo'yicha tezkor test yechmoqchisiz?",
          reply_markup: {
            inline_keyboard: [
              [
                { text: '📘 Ona tili', callback_data: 'quiz:ona_tili:0' },
                { text: '🏛 Tarix', callback_data: 'quiz:tarix:0' },
              ],
              [
                { text: '🇬🇧 Ingliz tili', callback_data: 'quiz:ingliz_tili:0' },
                { text: '🎓 Digital SAT', callback_data: 'quiz:sat:0' },
              ],
            ],
          },
        });
        res.json({ ok: true });
        return;
      }

      if (text.startsWith('/yordam') || text.startsWith('/help')) {
        await callTelegramApi('sendMessage', {
          chat_id: chatId,
          text: "📌 **NOVA Bot buyruqlari:**\n/start — Asosiy menyu va Mini App\n/sayt — To'liq NOVA platformasini ochish\n/savol — Kunlik Ona tili va Tarix savollari\n/test — Telegram chatda tezkor test ishlash\n\nShuningdek, istalgan o'quv savolingizni oddiy xabar sifatida yozsangiz, **NOVA AI Ustoz** o'zbek tilida javob beradi!",
          parse_mode: 'Markdown',
          reply_markup: buildMainMiniAppKeyboard(baseUrl),
        });
        res.json({ ok: true });
        return;
      }

      // Plain text -> NOVA AI Ustoz powered by Gemini
      await callTelegramApi('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {});
      let replyText = '';
      try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: text,
          config: {
            systemInstruction:
              "Sen NOVA ta'lim platformasining Telegram botidagi professional o'zbek tilidagi o'qituvchi ('NOVA AI Ustoz')san. Faqat o'zbek tilida (ingliz tili va SAT misollaridan tashqari), aniq, lo'nda va o'quvchiga foydali tarzda javob ber.",
          },
        });
        replyText = response.text?.trim() || "Savolingiz bo'yicha javob tayyorlab bo'lmadi, qayta urinib ko'ring.";
      } catch {
        replyText =
          "Hozircha AI Ustoz xizmatiga ulanib bo'lmadi. Birozdan so'ng urinib ko'ring yoki quyidagi tugma orqali NOVA Mini App'da testlarni ishlang:";
      }

      const webKeyboard = baseUrl.startsWith('https://')
        ? { inline_keyboard: [[{ text: '🚀 NOVA Platformasini ochish', web_app: { url: baseUrl } }]] }
        : undefined;

      await callTelegramApi('sendMessage', {
        chat_id: chatId,
        text: `🤖 NOVA AI Ustoz:\n\n${replyText.slice(0, 3800)}`,
        reply_markup: webKeyboard,
      });
    } catch (err) {
      console.error('Telegram webhook handling error:', err);
    }
    res.json({ ok: true });
  });

  // --- Online Chess Room Architecture Routes ---
  app.post('/api/chess/rooms', (req, res) => {
    const code = crypto.randomBytes(3).toString('hex').toUpperCase();
    const { playerName, initialState } = req.body ?? {};
    chessRooms.set(code, {
      code,
      fenState: initialState ?? null,
      moves: [],
      turn: 'w',
      players: { white: typeof playerName === 'string' ? playerName.slice(0, 40) : '1-o‘yinchi' },
      updatedAt: Date.now(),
    });
    res.json({ code });
  });

  app.get('/api/chess/rooms/:code', (req, res) => {
    const room = chessRooms.get(req.params.code.toUpperCase());
    if (!room) {
      res.status(404).json({ error: "Shaxmat xonasi topilmadi." });
      return;
    }
    res.json(room);
  });

  app.post('/api/chess/rooms/:code/sync', (req, res) => {
    const room = chessRooms.get(req.params.code.toUpperCase());
    if (!room) {
      res.status(404).json({ error: "Shaxmat xonasi topilmadi." });
      return;
    }
    const { fenState, moves, turn, blackPlayer } = req.body ?? {};
    if (fenState) room.fenState = fenState;
    if (Array.isArray(moves)) room.moves = moves;
    if (turn === 'w' || turn === 'b') room.turn = turn;
    if (typeof blackPlayer === 'string' && !room.players.black) {
      room.players.black = blackPlayer.slice(0, 40);
    }
    room.updatedAt = Date.now();
    res.json(room);
  });

  return app;
}

export async function startServer() {
  const app = createExpressApp();

  // --- Vite / Static Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NOVA server listening on http://0.0.0.0:${PORT}`);
  });
}

if (!IS_SERVERLESS) {
  startServer();
}
