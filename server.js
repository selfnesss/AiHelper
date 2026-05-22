import cors from 'cors'
import 'dotenv/config'
import express from 'express'
import OpenAI from 'openai'

const app = express()
const port = Number(process.env.PORT || 3001)
const baseURL = process.env.OPENAI_BASE_URL || undefined
const model = process.env.OPENAI_MODEL || (baseURL ? 'openai/gpt-4o' : 'gpt-5.4-mini')
const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL })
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

app.use(cors())
app.use(express.json())

app.post('/api/palette', async (req, res) => {
  if (!client) {
    res.status(500).json({ error: 'OPENAI_API_KEY is not set' })
    return
  }

  const { brief = '', room = 'Гостиная', colorCount = 5 } = req.body || {}

  try {
    const completion = await createPaletteCompletion({ brief, room, colorCount, structured: true })
    res.json(JSON.parse(completion.choices[0].message.content))
  } catch (error) {
    if (error?.status === 400) {
      try {
        const fallback = await createPaletteCompletion({ brief, room, colorCount, structured: false })
        res.json(JSON.parse(fallback.choices[0].message.content))
        return
      } catch (fallbackError) {
        console.error(fallbackError)
      }
    }

    console.error(error)
    res.status(500).json({ error: 'Failed to generate palette' })
  }
})

function createPaletteCompletion({ brief, room, colorCount, structured }) {
  return client.chat.completions.create({
    model,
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

app.listen(port, () => {
  console.log(`AI server running on http://localhost:${port}`)
})
