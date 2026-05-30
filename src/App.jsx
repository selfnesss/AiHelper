import { useMemo, useState } from 'react'
import './App.css'

const rooms = [
  { id: 'living', name: 'Гостиная', object: 'диван', detail: 'общая зона, где цвет должен быть спокойным и живым' },
  { id: 'bedroom', name: 'Спальня', object: 'кровать', detail: 'тихая зона, где важны мягкость и расслабление' },
  { id: 'kitchen', name: 'Кухня', object: 'фасады', detail: 'рабочая зона, где цвет должен быть практичным' },
]

const palettes = [
  {
    id: 'warm-light',
    name: 'Теплая светлая база',
    mood: 'уютно, чисто, не скучно',
    match: 96,
    colors: {
      wall: '#f3eadf',
      furniture: '#d6bf9f',
      wood: '#9a7152',
      accent: '#496f68',
      textile: '#1f3045',
    },
    materials: ['дуб', 'лен', 'молочная керамика'],
    idea: 'Светлые стены дают воздух, теплая мебель делает комнату мягкой, а зеленовато-серый акцент собирает интерьер.',
  },
  {
    id: 'soft-green',
    name: 'Мягкий природный',
    mood: 'спокойно, натурально, светло',
    match: 93,
    colors: {
      wall: '#eef0e6',
      furniture: '#c9b89d',
      wood: '#8b755f',
      accent: '#6f8173',
      textile: '#2f443a',
    },
    materials: ['ясень', 'букле', 'матовый металл'],
    idea: 'Зеленый акцент лучше держать приглушенным: так он не спорит с мебелью и выглядит дороже.',
  },
  {
    id: 'graphic-contrast',
    name: 'Светлый контраст',
    mood: 'графично, современно, но уютно',
    match: 89,
    colors: {
      wall: '#f6f3ed',
      furniture: '#c9c3b8',
      wood: '#815f4a',
      accent: '#223047',
      textile: '#b87858',
    },
    materials: ['орех', 'плотная ткань', 'черный металл'],
    idea: 'Контраст лучше добавить через небольшие элементы: ножки мебели, свет, рамы и текстиль, а не затемнять всю комнату.',
  },
]

const examples = [
  'Хочу светлую гостиную, теплый диван, дерево и немного зеленого акцента.',
  'Нужна спокойная спальня без ярких цветов, чтобы было мягко и дорого.',
  'Хочу современную кухню: светлая база, темные детали и теплое дерево.',
]

const steps = [
  ['01', 'Клиент пишет пожелания', 'Например: светло, теплый диван, дерево, без ярких цветов.'],
  ['02', 'Собирается цветовая схема', 'Отдельно подбираются цвета стен, мебели, фактуры, акцента и текстиля.'],
  ['03', 'Фиксируются правила применения', 'В конце видно, где использовать цвет и какие детали лучше не перегружать.'],
]

const colorLabels = {
  wall: 'Стены',
  furniture: 'Мебель',
  wood: 'Фактура',
  accent: 'Акцент',
  textile: 'Текстиль',
}

const previewColorLabels = {
  wall: 'Стены',
  furniture: 'Мебель',
  wood: 'Факт.',
  accent: 'Акцент',
  textile: 'Текст.',
}

const variationLabels = ['Баланс', 'Теплее', 'Холоднее', 'Графичнее']
const colorCountOptions = [3, 4, 5]
const paletteKeysByCount = {
  3: ['wall', 'furniture', 'accent'],
  4: ['wall', 'furniture', 'wood', 'accent'],
  5: ['wall', 'furniture', 'wood', 'accent', 'textile'],
}

function App() {
  const [activeRoom, setActiveRoom] = useState(rooms[0])
  const [brief, setBrief] = useState(examples[0])
  const [selectedPalette, setSelectedPalette] = useState(() => choosePalette(examples[0]))
  const [selectedVariation, setSelectedVariation] = useState(0)
  const [colorCount, setColorCount] = useState(5)
  const [generatedBrief, setGeneratedBrief] = useState(examples[0])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState('')
  const variations = useMemo(() => buildVariations(selectedPalette.colors), [selectedPalette])
  const activeVariation = variations[selectedVariation]
  const activeRoomPalette = useMemo(
    () => buildRoomPalette(activeVariation, activeRoom.id),
    [activeRoom.id, activeVariation],
  )
  const activeGradient = useMemo(() => {
    const colors = getPaletteEntries(activeVariation, colorCount).map(([, color]) => color)

    return `conic-gradient(${colors
      .map((color, index) => `${color} ${(index / colors.length) * 100}% ${((index + 1) / colors.length) * 100}%`)
      .join(', ')})`
  }, [activeVariation, colorCount])

  const aiResult = useMemo(
    () => buildColorAdvice(generatedBrief, activeRoom, selectedPalette, selectedVariation, activeVariation),
    [activeRoom, activeVariation, generatedBrief, selectedPalette, selectedVariation],
  )
  const variationBenefit = useMemo(
    () => buildVariationBenefit(selectedPalette, selectedVariation),
    [selectedPalette, selectedVariation],
  )

  const generatePalette = async () => {
    const nextBrief = brief.trim() || examples[0]

    setIsGenerating(true)
    setGenerationError('')

    try {
      const response = await fetch('/api/palette', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief: nextBrief,
          room: 'Интерьер',
          colorCount,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'AI request failed')
      }

      setBrief(nextBrief)
      setGeneratedBrief(nextBrief)
      setSelectedPalette(normalizeAiPalette(data))
      setSelectedVariation(0)
    } catch (error) {
      setGenerationError(getGenerationErrorMessage(error))
    } finally {
      setIsGenerating(false)
    }
  }

  const applyBrief = (nextBrief) => {
    const palette = choosePalette(nextBrief)

    if (selectedPalette.id !== palette.id) {
      setSelectedVariation(0)
    }

    setBrief(nextBrief)
    setGeneratedBrief(nextBrief)
    setSelectedPalette(palette)
    setGenerationError('')
  }

  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <header className="topbar">
          <a className="brand" href="#hero-title" aria-label="Colorroom Studio">
            <span className="brand-mark">CR</span>
            <span>Colorroom Studio</span>
          </a>
          <nav className="nav" aria-label="Разделы">
            <a href="#studio">Подбор</a>
            <a href="#palettes">Схемы</a>
            <a href="#logic">Процесс</a>
          </nav>
        </header>

        <div className="hero-grid" id="studio">
          <section className="app-shell" aria-label="Подбор цвета комнаты и мебели">
            <div className="app-header">
              <div>
                <p className="eyebrow">Интерьерная палитра</p>
                <h1 id="hero-title">Подбор цвета для комнаты</h1>
              </div>
              <div className="score-badge color-count-control" aria-label="Количество цветов в схеме">
                <span>схема</span>
                <strong>{colorCount} {getColorWord(colorCount)}</strong>
                <div className="count-options">
                  {colorCountOptions.map((count) => (
                    <button
                      aria-pressed={colorCount === count}
                      className={colorCount === count ? 'active' : ''}
                      key={count}
                      onClick={() => setColorCount(count)}
                      type="button"
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="app-grid">
              <aside className="input-panel" aria-label="Пожелания клиента">
                <div className="panel-heading">
                  <strong>Бриф</strong>
                  <span>Настроение, мебель и ограничения по цвету.</span>
                </div>

                <label className="brief-field" htmlFor="brief">
                  <span>Пожелания</span>
                  <textarea
                    id="brief"
                    onChange={(event) => applyBrief(event.target.value)}
                    value={brief}
                  />
                </label>

                <div className="brief-color-wheel" aria-label="Текущая цветовая палитра">
                  <div>
                    <span>Палитра</span>
                    <small>{selectedPalette.name} · {variationLabels[selectedVariation]}</small>
                  </div>
                  <div className="color-wheel-disc" style={{ background: activeGradient }}>
                    <i />
                  </div>
                </div>

                {generationError && <p className="generation-error">{generationError}</p>}

                <button
                  className="generate-button"
                  disabled={isGenerating}
                  onClick={generatePalette}
                  type="button"
                >
                  {isGenerating ? 'Собираю схему...' : 'Собрать схему'}
                </button>
              </aside>

              <section className={`color-board ${selectedPalette.id}`} aria-label="Варианты палитры">
                <div className="variation-header">
                  <div>
                    <p className="eyebrow">Варианты сочетания</p>
                    <h2>{selectedPalette.name}</h2>
                  </div>
                  <span>{selectedPalette.mood}</span>
                </div>

                <div className="variation-grid">
                  {variations.map((variation, index) => (
                    <button
                      className={selectedVariation === index ? 'variation-card active' : 'variation-card'}
                      key={variationLabels[index]}
                      onClick={() => setSelectedVariation(index)}
                      type="button"
                    >
                      <div className={`variation-preview color-count-${colorCount}`}>
                        {getPaletteEntries(variation, colorCount).map(([key, color]) => (
                          <span key={key} style={{ backgroundColor: color }} />
                        ))}
                      </div>
                      <div className="variation-info">
                        <strong>{variationLabels[index]}</strong>
                        <span>{getVariationDescription(index)}</span>
                      </div>
                      <div className="mini-tokens">
                        {getPaletteEntries(variation, colorCount).map(([key, color]) => (
                          <div key={key}>
                            <i style={{ backgroundColor: color }} />
                            <span>{colorLabels[key]}</span>
                          </div>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </section>

            </div>
          </section>

          <aside className="palette-summary" aria-label="Сводка выбранной палитры">
            <div className="summary-lead">
              <p className="eyebrow">Спецификация</p>
              <h2>{selectedPalette.name}</h2>
              <p>
                Общая палитра для интерьера: {selectedPalette.mood}. Цвета ниже можно адаптировать под разные комнаты.
              </p>
            </div>

            <div className="summary-swatches" aria-label="Цвета выбранного варианта">
              {getPaletteEntries(activeVariation, colorCount).map(([key, color]) => (
                <div key={key}>
                  <i style={{ backgroundColor: color }} />
                  <span>{colorLabels[key]}</span>
                  <strong>{color}</strong>
                </div>
              ))}
            </div>

            <div className="summary-advice">
              <div className="summary-advice-head">
                <div>
                  <p className="eyebrow">Преимущество выбора</p>
                  <strong>{selectedPalette.name} · {variationLabels[selectedVariation]}</strong>
                </div>
              </div>

              <h3>{variationBenefit.title}</h3>
              <p>{variationBenefit.text}</p>

              <div className="summary-material-tags">
                {variationBenefit.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>

            <div className="summary-notes">
              <div>
                <span>Сочетаемость</span>
                <strong>{aiResult.score >= 94 ? 'очень высокий' : aiResult.score >= 88 ? 'уверенный' : 'требует проверки'}</strong>
              </div>
              <div>
                <span>Материалы</span>
                <strong>{selectedPalette.materials.slice(0, 3).join(', ')}</strong>
              </div>
              <div className="summary-rule-list">
                {aiResult.rules.map((rule) => (
                  <p key={rule}>{rule}</p>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="palette-section" id="palettes">
        <div className="section-heading">
          <p className="eyebrow">Варианты</p>
          <h2>Одна палитра в разных комнатах</h2>
        </div>

        <div className="room-options">
          {rooms.map((room) => {
            const roomPalette = buildRoomPalette(activeVariation, room.id)

            return (
              <button
                className={activeRoom.id === room.id ? 'active' : ''}
                key={room.id}
                onClick={() => setActiveRoom(room)}
                type="button"
              >
                <div className={`room-palette-preview color-count-${colorCount}`}>
                  {getPaletteEntries(roomPalette, colorCount).map(([key, color]) => (
                    <div
                      key={key}
                      style={{ '--palette-text': getReadableTextColor(color), backgroundColor: color }}
                    >
                      <span>{previewColorLabels[key]}</span>
                    </div>
                  ))}
                </div>
                <span>{room.name}</span>
                <small>{getRoomPaletteDescription(room.id)}</small>
                <div className="room-option-colors">
                  {getPaletteEntries(roomPalette, colorCount).map(([key, color]) => (
                    <i key={key} style={{ backgroundColor: color }} title={`${colorLabels[key]} ${color}`} />
                  ))}
                </div>
              </button>
            )
          })}
        </div>

        <div className="room-palette-detail" aria-label={`Цвета для комнаты ${activeRoom.name}`}>
          <div>
            <p className="eyebrow">Цвета комнаты</p>
            <h3>{activeRoom.name}: {getRoomPaletteDescription(activeRoom.id)}</h3>
          </div>

          <div className="room-color-spec">
            {getPaletteEntries(activeRoomPalette, colorCount).map(([key, color]) => (
              <div key={key}>
                <i style={{ backgroundColor: color }} />
                <span>{colorLabels[key]}</span>
                <strong>{color}</strong>
              </div>
            ))}
          </div>

          <div className="room-use-list">
            <div className="room-use-card">
              <p className="eyebrow">Как применять</p>
              {getRoomUseTips(activeRoom.id).map((tip) => (
                <p className="room-use-point" key={tip}>{tip}</p>
              ))}
            </div>

            <div className="room-use-card ratio-card">
              <p className="eyebrow">Пропорции</p>
              <strong>{getRoomRatioTitle(activeRoom.id)}</strong>
              <div className="ratio-bars">
                {getRoomRatio(colorCount).map(({ label, value }) => (
                  <div key={label}>
                    <span>{value}%</span>
                    <i style={{ '--ratio': `${value}%` }} />
                    <em>{label}</em>
                  </div>
                ))}
              </div>
            </div>

            <div className="room-use-card">
              <p className="eyebrow">Проверить</p>
              <strong>{getRoomRatioNote(colorCount)}</strong>
              <p>Перед покупкой сравните выбранные оттенки при дневном и вечернем свете.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="logic-section" id="logic">
        <div className="section-heading">
          <p className="eyebrow">Как работает</p>
          <h2>Понятная схема вместо случайного набора красивых цветов</h2>
        </div>

        <div className="steps-grid">
          {steps.map(([index, title, text]) => (
            <article key={title}>
              <span>{index}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

function choosePalette(brief) {
  const text = brief.toLowerCase()

  if (text.includes('контраст') || text.includes('темн') || text.includes('граф') || text.includes('черн')) {
    return palettes[2]
  }

  if (text.includes('зел') || text.includes('природ') || text.includes('натурал') || text.includes('спокой')) {
    return palettes[1]
  }

  return palettes[0]
}

function buildColorAdvice(brief, room, palette, variationIndex, variation) {
  const text = brief.toLowerCase()
  const wantsLight = text.includes('свет') || text.includes('воздух') || text.includes('простор')
  const wantsWood = text.includes('дерев') || text.includes('дуб') || text.includes('орех')
  const wantsCalm = text.includes('спокой') || text.includes('мягк') || text.includes('уют')
  const wantsDark = text.includes('темн') || text.includes('контраст') || text.includes('черн')
  const variationNote = [
    'Это сбалансированная схема: ее можно использовать как основной вариант для комнаты.',
    'Эта вариация теплее: в ней больше мягких оттенков и тактильности.',
    'Эта вариация холоднее: база чище, а акцент ближе к прохладной гамме.',
    'Эта вариация графичнее: контраст выше, детали читаются заметнее.',
  ][variationIndex]

  const localRules = [
    wantsLight
      ? 'Стены оставить светлыми: так мебель читается легче, а комната кажется больше.'
      : 'Не делать стены слишком активными: главный цвет лучше перенести на мебель или текстиль.',
    wantsWood
      ? 'Дерево повторить минимум два раза: в мебели и в малом декоре.'
      : 'Деревянный оттенок оставить теплым, чтобы палитра не стала холодной.',
    wantsDark
      ? 'Темный цвет использовать дозированно: рамы, светильники, ручки, тонкий кант.'
      : 'Акцентный цвет поддержать подушками, вазой или постером.',
  ]

  return {
    score: Math.min(
      98,
      palette.match + (wantsLight ? 1 : 0) + (wantsWood ? 1 : 0) + (variationIndex === 0 ? 0 : -variationIndex),
    ),
    title: wantsDark ? 'светлая база с темным акцентом' : wantsCalm ? 'мягкое спокойное сочетание' : 'теплая сбалансированная палитра',
    text: `${variationNote} Для комнаты “${room.name}” выбран цвет ${room.object} ${variation.furniture}, стены ${variation.wall}, акцент ${variation.accent}. ${palette.idea}`,
    rules: palette.rules?.length ? palette.rules : localRules,
  }
}

function getPaletteEntries(colors, colorCount) {
  return paletteKeysByCount[colorCount].map((key) => [key, colors[key]])
}

function getColorWord(count) {
  return count === 5 ? 'цветов' : 'цвета'
}

function buildVariationBenefit(palette, variationIndex) {
  const benefits = [
    {
      title: 'Самый универсальный вариант',
      text: `Баланс хорошо работает как основа проекта: цвета не спорят между собой, ${palette.idea.toLowerCase()} Такой выбор проще перенести на разные комнаты без ощущения случайного набора оттенков.`,
      tags: ['универсально', 'легко масштабировать', 'меньше риска'],
    },
    {
      title: 'Больше тепла и тактильности',
      text: 'Теплая версия делает интерьер мягче: фактуры выглядят ближе к натуральным материалам, мебель кажется уютнее, а акцент не забирает на себя слишком много внимания. Хорошо подходит, когда хочется более домашнего и спокойного впечатления.',
      tags: ['уютнее', 'мягче свет', 'теплые фактуры'],
    },
    {
      title: 'Чище и визуально легче',
      text: 'Холодная версия добавляет воздуху и собранности: база выглядит свежее, акцент становится спокойнее, а комната кажется менее перегруженной. Это хороший выбор, если нужно сохранить цвет, но сделать интерьер более легким.',
      tags: ['больше воздуха', 'чище база', 'спокойный акцент'],
    },
    {
      title: 'Больше графики и характера',
      text: 'Графичная версия усиливает контраст и делает силуэт мебели выразительнее. Ее лучше использовать, когда интерьеру нужна структура: четкие линии, темные детали, заметные акценты и более взрослое настроение.',
      tags: ['выразительнее', 'строже силуэт', 'сильный акцент'],
    },
  ]

  return benefits[variationIndex]
}

function normalizeAiPalette(data) {
  return {
    id: `custom-${Date.now()}`,
    name: data.name || 'Новая палитра',
    mood: data.mood || 'под запрос клиента',
    match: clampNumber(data.match, 72, 98),
    colors: {
      wall: normalizeHex(data.colors?.wall, '#f3eadf'),
      furniture: normalizeHex(data.colors?.furniture, '#d6bf9f'),
      wood: normalizeHex(data.colors?.wood, '#9a7152'),
      accent: normalizeHex(data.colors?.accent, '#496f68'),
      textile: normalizeHex(data.colors?.textile, '#1f3045'),
    },
    materials: Array.isArray(data.materials) && data.materials.length ? data.materials : ['фактура', 'текстиль', 'керамика'],
    idea: data.advice || 'Палитра собрана по пожеланиям клиента.',
    rules: Array.isArray(data.rules) ? data.rules.slice(0, 3) : [],
  }
}

function normalizeHex(value, fallback) {
  return /^#[0-9A-Fa-f]{6}$/.test(value || '') ? value : fallback
}

function clampNumber(value, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return min
  return Math.max(min, Math.min(max, number))
}

function getGenerationErrorMessage(error) {
  if (error.message.includes('AI service is unavailable')) {
    return 'AI-сервис временно недоступен. Попробуйте позже.'
  }

  return 'Не удалось получить палитру. Попробуйте еще раз.'
}

function buildVariations(colors) {
  const warmAccent = shiftColor(colors.accent, { h: -18, s: 0.08, l: 0.05 })
  const coolAccent = shiftColor(colors.accent, { h: 22, s: 0.06, l: 0 })
  const deepAccent = shiftColor(colors.accent, { h: 8, s: 0.08, l: -0.18 })
  const warmTexture = shiftColor(colors.wood, { h: -12, s: 0.08, l: 0.04 })
  const coolTexture = mixColor(shiftColor(colors.wood, { h: 28, s: -0.05, l: 0.04 }), colors.accent, 0.18)

  return [
    colors,
    {
      wall: shiftColor(colors.wall, { h: -8, s: 0.03, l: 0.04 }),
      furniture: mixColor(shiftColor(colors.furniture, { h: -10, s: 0.04, l: 0.02 }), colors.wood, 0.16),
      wood: warmTexture,
      accent: warmAccent,
      textile: mixColor(warmAccent, colors.textile, 0.34),
    },
    {
      wall: shiftColor(colors.wall, { h: 18, s: -0.02, l: 0.05 }),
      furniture: mixColor(shiftColor(colors.furniture, { h: 18, s: -0.04, l: 0.02 }), '#ffffff', 0.08),
      wood: coolTexture,
      accent: coolAccent,
      textile: mixColor(coolAccent, colors.textile, 0.42),
    },
    {
      wall: mixColor(colors.wall, '#ffffff', 0.18),
      furniture: shiftColor(colors.furniture, { h: 0, s: -0.04, l: -0.08 }),
      wood: shiftColor(colors.wood, { h: 0, s: -0.08, l: -0.14 }),
      accent: deepAccent,
      textile: shiftColor(colors.textile, { h: 0, s: 0.08, l: -0.18 }),
    },
  ]
}

function getVariationDescription(index) {
  const descriptions = [
    'Нейтральная схема для стен, мебели и деталей.',
    'Больше теплоты в фактурах и деталях.',
    'Прохладнее база, чище контраст.',
    'Выше контраст, строже силуэт.',
  ]

  return descriptions[index]
}

function buildRoomPalette(colors, roomId) {
  if (roomId === 'bedroom') {
    return {
      wall: mixColor(colors.wall, '#ffffff', 0.14),
      furniture: mixColor(colors.furniture, '#ffffff', 0.1),
      wood: shiftColor(colors.wood, { h: 8, s: -0.06, l: 0.03 }),
      accent: mixColor(colors.accent, colors.wall, 0.2),
      textile: mixColor(colors.textile, colors.accent, 0.28),
    }
  }

  if (roomId === 'kitchen') {
    return {
      wall: mixColor(colors.wall, '#ffffff', 0.08),
      furniture: mixColor(colors.furniture, colors.wall, 0.18),
      wood: shiftColor(colors.wood, { h: -4, s: 0.04, l: -0.06 }),
      accent: shiftColor(colors.accent, { h: 4, s: 0.05, l: -0.08 }),
      textile: shiftColor(colors.textile, { h: 0, s: -0.02, l: -0.02 }),
    }
  }

  return {
    wall: colors.wall,
    furniture: mixColor(colors.furniture, colors.wood, 0.08),
    wood: colors.wood,
    accent: shiftColor(colors.accent, { h: -2, s: -0.02, l: 0.02 }),
    textile: colors.textile,
  }
}

function getRoomPaletteDescription(roomId) {
  const descriptions = {
    living: 'основная схема: мягкая база, заметный акцент и спокойный текстиль',
    bedroom: 'та же гамма, но светлее и тише для зоны отдыха',
    kitchen: 'практичнее и контрастнее, чтобы фасады и детали читались чище',
  }

  return descriptions[roomId]
}

function getRoomUseTips(roomId) {
  const tips = {
    living: [
      'Стены держать самым спокойным цветом, чтобы комната не уставляла взгляд.',
      'Акцент использовать в подушках, постере, вазе или небольшом кресле.',
      'Темный текстиль оставить дозированно: плед, кант, одна крупная деталь.',
    ],
    bedroom: [
      'Самые светлые оттенки оставить для стен и крупного текстиля.',
      'Акцент лучше приглушить: изголовье, прикроватный свет или покрывало.',
      'Темный цвет использовать только как тонкую графику, не как основную массу.',
    ],
    kitchen: [
      'Фасады сделать на полтона плотнее стен, чтобы кухня читалась аккуратно.',
      'Фактуру дерева повторить в столешнице, ручках или открытой полке.',
      'Акцентный цвет оставить для фартука, стульев или небольшой техники.',
    ],
  }

  return tips[roomId]
}

function getRoomRatio(colorCount) {
  if (colorCount === 3) {
    return [
      { label: 'база', value: 65 },
      { label: 'мебель', value: 25 },
      { label: 'акцент', value: 10 },
    ]
  }

  if (colorCount === 4) {
    return [
      { label: 'база', value: 55 },
      { label: 'мебель', value: 25 },
      { label: 'фактура', value: 12 },
      { label: 'акцент', value: 8 },
    ]
  }

  return [
    { label: 'стены', value: 50 },
    { label: 'мебель', value: 22 },
    { label: 'фактура', value: 14 },
    { label: 'акцент', value: 8 },
    { label: 'текстиль', value: 6 },
  ]
}

function getRoomRatioTitle(roomId) {
  const titles = {
    living: 'спокойная база, заметный акцент',
    bedroom: 'мягкая база, минимум контраста',
    kitchen: 'чистая база, практичные детали',
  }

  return titles[roomId]
}

function getRoomRatioNote(colorCount) {
  if (colorCount === 3) {
    return 'Короткая схема: стены, крупная мебель и один акцент.'
  }

  if (colorCount === 4) {
    return 'Фактура добавляет глубину без лишнего визуального шума.'
  }

  return 'Текстиль выделен отдельно, поэтому комнату проще собрать в едином стиле.'
}

function getReadableTextColor(hex) {
  const { r, g, b } = hexToRgb(hex)
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255

  return luminance > 0.56 ? 'rgba(36, 48, 46, 0.78)' : 'rgba(255, 253, 249, 0.86)'
}

function mixColor(hex, targetHex, amount) {
  const color = hexToRgb(hex)
  const target = hexToRgb(targetHex)
  const mixed = {
    r: Math.round(color.r + (target.r - color.r) * amount),
    g: Math.round(color.g + (target.g - color.g) * amount),
    b: Math.round(color.b + (target.b - color.b) * amount),
  }

  return rgbToHex(mixed)
}

function shiftColor(hex, { h = 0, s = 0, l = 0 }) {
  const hsl = rgbToHsl(hexToRgb(hex))
  return hslToHex({
    h: (hsl.h + h + 360) % 360,
    s: clamp01(hsl.s + s),
    l: clamp01(hsl.l + l),
  })
}

function hexToRgb(hex) {
  const value = hex.replace('#', '')
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  }
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`
}

function rgbToHsl({ r, g, b }) {
  const red = r / 255
  const green = g / 255
  const blue = b / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const lightness = (max + min) / 2

  if (max === min) {
    return { h: 0, s: 0, l: lightness }
  }

  const delta = max - min
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)
  let hue = 0

  if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0)
  if (max === green) hue = (blue - red) / delta + 2
  if (max === blue) hue = (red - green) / delta + 4

  return { h: hue * 60, s: saturation, l: lightness }
}

function hslToHex({ h, s, l }) {
  const chroma = (1 - Math.abs(2 * l - 1)) * s
  const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1))
  const match = l - chroma / 2
  let red = 0
  let green = 0
  let blue = 0

  if (h < 60) [red, green, blue] = [chroma, x, 0]
  else if (h < 120) [red, green, blue] = [x, chroma, 0]
  else if (h < 180) [red, green, blue] = [0, chroma, x]
  else if (h < 240) [red, green, blue] = [0, x, chroma]
  else if (h < 300) [red, green, blue] = [x, 0, chroma]
  else [red, green, blue] = [chroma, 0, x]

  return rgbToHex({
    r: Math.round((red + match) * 255),
    g: Math.round((green + match) * 255),
    b: Math.round((blue + match) * 255),
  })
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value))
}

export default App
