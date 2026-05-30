import 'dotenv/config'
import { createReadStream, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import OpenAI from 'openai'

const port = Number(process.env.PORT || 3001)
const distDir = join(process.cwd(), 'dist')
const aiBaseURL = process.env.APP_AI_BASE_URL || undefined
const aiModel = process.env.APP_AI_MODEL || 'gpt-5.4-mini'
const aiKey = process.env.APP_AI_KEY
const client = aiKey
  ? new OpenAI({ apiKey: aiKey, baseURL: aiBaseURL })
  : null

const paletteSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['name', 'mood', 'match', 'colors', 'materials', 'advice', 'rules'],
  properties: {
    name: { type: 'string' },
    mood: { type: 'string' },
    match: { type: 'integer', minimum: 0, maximum: 100 },
    colors: {
      type: 'object',
      additionalProperties: false,
      required: ['wall', 'furniture', 'wood', 'accent', 'textile'],
      properties: {
        wall: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
        furniture: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
        wood: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
        accent: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
        textile: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' },
      },
    },
    materials: {
      type: 'array',
      minItems: 3,
      maxItems: 5,
      items: { type: 'string' },
    },
    advice: { type: 'string' },
    rules: {
      type: 'array',
      minItems: 3,
      maxItems: 3,
      items: { type: 'string' },
    },
  },
}

const systemPrompt =
  'Ты AI-помощник по интерьерным цветам. Подбирай гармоничные HEX-цвета для стен, мебели, дерева, акцента и текстиля. Отвечай только валидным JSON.'

const server = createServer(async (req, res) => {
  setCorsHeaders(res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  if (req.url?.startsWith('/api/')) {
    if (req.method !== 'POST' || req.url !== '/api/palette') {
      sendJson(res, 404, { error: 'Not found' })
      return
    }

    await handlePaletteRequest(req, res)
    return
  }

  serveStatic(req, res)
})

async function handlePaletteRequest(req, res) {

  if (!client) {
    sendJson(res, 503, { error: 'AI service is unavailable' })
    return
  }

  const body = await readJsonBody(req)
  const { brief = '', room = 'Гостиная', colorCount = 5 } = body || {}

  try {
    const completion = await createPaletteCompletion({ brief, room, colorCount, structured: true })
    sendJson(res, 200, JSON.parse(completion.choices[0].message.content))
  } catch (error) {
    if (error?.status === 400) {
      try {
        const fallback = await createPaletteCompletion({ brief, room, colorCount, structured: false })
        sendJson(res, 200, JSON.parse(fallback.choices[0].message.content))
        return
      } catch (fallbackError) {
        console.error(fallbackError)
      }
    }

    console.error(error)
    sendJson(res, 500, { error: 'Failed to generate palette' })
  }
}

function createPaletteCompletion({ brief, room, colorCount, structured }) {
  return client.chat.completions.create({
    model: aiModel,
    messages: [
      {
        role: 'system',
        content: structured
          ? systemPrompt
          : `${systemPrompt} Не используй markdown. Не добавляй текст до или после JSON.`,
      },
      {
        role: 'user',
        content: structured
          ? `Комната: ${room}\nКоличество цветов в интерфейсе: ${colorCount}\nПожелания клиента: ${brief}`
          : `Комната: ${room}
Количество цветов в интерфейсе: ${colorCount}
Пожелания клиента: ${brief}

Верни JSON строго такой структуры:
{
  "name": "название палитры",
  "mood": "настроение",
  "match": 0,
  "colors": {
    "wall": "#HEXHEX",
    "furniture": "#HEXHEX",
    "wood": "#HEXHEX",
    "accent": "#HEXHEX",
    "textile": "#HEXHEX"
  },
  "materials": ["материал 1", "материал 2", "материал 3"],
  "advice": "почему эти цвета сочетаются",
  "rules": ["совет 1", "совет 2", "совет 3"]
}`,
      },
    ],
    ...(structured
      ? {
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'interior_palette',
              strict: true,
              schema: paletteSchema,
            },
          },
        }
      : {}),
    temperature: 0.4,
    max_tokens: 900,
  })
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let body = ''

    req.on('data', (chunk) => {
      body += chunk
    })

    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch {
        resolve({})
      }
    })
  })
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(payload))
}

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendText(res, 405, 'Method not allowed')
    return
  }

  const url = new URL(req.url || '/', 'http://localhost')
  const pathname = decodeURIComponent(url.pathname)
  const requestedPath = pathname === '/' ? '/index.html' : pathname
  const filePath = safeJoin(distDir, requestedPath)
  const fallbackPath = join(distDir, 'index.html')
  const targetPath = filePath && existsSync(filePath) ? filePath : fallbackPath

  if (!existsSync(targetPath)) {
    sendText(res, 404, 'Build is missing. Run npm run build first.')
    return
  }

  res.writeHead(200, { 'Content-Type': getContentType(targetPath) })

  if (req.method === 'HEAD') {
    res.end()
    return
  }

  createReadStream(targetPath).pipe(res)
}

function safeJoin(root, requestedPath) {
  const filePath = normalize(join(root, requestedPath))
  return filePath.startsWith(root) ? filePath : null
}

function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end(text)
}

function getContentType(filePath) {
  const contentTypes = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
  }

  return contentTypes[extname(filePath)] || 'application/octet-stream'
}

server.listen(port, () => {
  console.log(`AI server running on http://localhost:${port}`)
})
