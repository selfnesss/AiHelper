import { useMemo, useRef, useState } from 'react'
import './App.css'

const styles = [
  {
    id: 'soft-modern',
    name: 'Soft modern',
    mood: 'тепло, чисто, спокойно',
    match: 94,
    colors: ['#f4efe6', '#d8c6ad', '#8f6f57', '#476a66', '#1f2f46'],
    materials: ['дуб', 'лен', 'матовый металл'],
    furniture: ['мягкий модульный диван', 'овальный стол', 'скрытые системы хранения'],
    advice:
      'AI предлагает держать общую базу в теплых светлых тонах, а акценты переносить через текстиль, керамику и темное дерево.',
  },
  {
    id: 'japandi',
    name: 'Japandi',
    mood: 'минимализм, дерево, воздух',
    match: 91,
    colors: ['#f7f2ea', '#c9b89e', '#6f7d6d', '#2f3d35', '#171d1a'],
    materials: ['ясень', 'букле', 'камень'],
    furniture: ['низкая кровать', 'рейки из дерева', 'бумажные светильники'],
    advice:
      'AI выравнивает комнаты через натуральные фактуры и низкие силуэты мебели, чтобы квартира ощущалась цельной.',
  },
  {
    id: 'urban-warm',
    name: 'Urban warm',
    mood: 'город, графика, уют',
    match: 88,
    colors: ['#f1ede5', '#b9795c', '#d0a64f', '#365d78', '#171a24'],
    materials: ['орех', 'стекло', 'микроцемент'],
    furniture: ['диван прямой формы', 'акцентное кресло', 'металлические стеллажи'],
    advice:
      'AI добавляет более контрастную графику, но повторяет дерево и теплые акценты во всех комнатах квартиры.',
  },
]

const rooms = [
  {
    id: 'living',
    name: 'Гостиная',
    zone: 'общая зона',
    focus: 'диван, свет, хранение',
    score: '96%',
  },
  {
    id: 'bedroom',
    name: 'Спальня',
    zone: 'тихая зона',
    focus: 'текстиль, кровать, шторы',
    score: '92%',
  },
  {
    id: 'kitchen',
    name: 'Кухня',
    zone: 'рабочая зона',
    focus: 'фасады, столешница, стулья',
    score: '89%',
  },
]

const metrics = [
  ['1 стиль', 'для всех комнат квартиры'],
  ['12 мин', 'до первого дизайн-направления'],
  ['4 слоя', 'цвет, мебель, свет, материалы'],
]

const steps = [
  ['01', 'Скан квартиры', 'AI учитывает планировку, свет, размеры и уже купленные вещи.'],
  ['02', 'Стиль-система', 'Палитра, материалы и формы собираются в единый дизайн-код.'],
  ['03', 'Подбор вещей', 'Мебель и декор фильтруются по стилю, бюджету и совместимости.'],
  ['04', 'Проверка цельности', 'AI показывает, где комната выбивается из общего настроения квартиры.'],
]

const initialItemOffsets = {
  Диван: { r: 0, x: 0, y: 0 },
  Стол: { r: 0, x: 0, y: 0 },
  Хранение: { r: 0, x: 0, y: 0 },
}

function App() {
  const [activeStyle, setActiveStyle] = useState(styles[0])
  const [activeRoom, setActiveRoom] = useState(rooms[0])
  const [budget, setBudget] = useState('Средний')
  const [scanFile, setScanFile] = useState('')
  const [isEditingScan, setIsEditingScan] = useState(false)

  const roomBrief = useMemo(
    () => `${activeRoom.name}: ${activeStyle.furniture[0]}, ${activeStyle.materials[0]}, ${activeRoom.focus}`,
    [activeRoom, activeStyle],
  )

  return (
    <main>
      <section className="hero-section" aria-labelledby="hero-title">
        <header className="topbar">
          <a className="brand" href="#hero-title" aria-label="Interior AI Studio">
            <span className="brand-mark">AI</span>
            <span>Interior Studio</span>
          </a>
          <nav className="nav" aria-label="Разделы проекта">
            <a href="#studio">Студия</a>
            <a href="#logic">Логика</a>
            <a href="#portfolio">Кейс</a>
          </nav>
        </header>

        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">AI-помощник для дизайна квартиры</p>
            <h1 id="hero-title">Единый стиль квартиры из цветов, мебели и материалов</h1>
            <p className="lead">
              Концепт сайта, где ИИ помогает собрать интерьер как систему: подбирает палитру,
              связывает комнаты между собой, предлагает мебель и объясняет, почему вещи сочетаются.
            </p>
            <div className="hero-actions">
              <a className="primary-action" href="#studio">Собрать стиль</a>
              <a className="secondary-action" href="#logic">Смотреть сценарий</a>
            </div>
          </div>

          <InteriorStudio
            activeRoom={activeRoom}
            activeStyle={activeStyle}
            budget={budget}
            roomBrief={roomBrief}
            isEditingScan={isEditingScan}
            scanFile={scanFile}
            setActiveRoom={setActiveRoom}
            setActiveStyle={setActiveStyle}
            setBudget={setBudget}
            setIsEditingScan={setIsEditingScan}
            setScanFile={setScanFile}
          />
        </div>
      </section>

      <section className="metrics-band" aria-label="Польза продукта">
        {metrics.map(([value, label]) => (
          <div className="metric" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className="content-section" id="logic">
        <div className="section-heading">
          <p className="eyebrow">UX-идея</p>
          <h2>ИИ не просто подбирает красивые вещи, а держит дизайн-систему квартиры</h2>
        </div>
        <div className="case-grid">
          {steps.map(([index, title, text]) => (
            <article className="case-card" key={title}>
              <span className="case-index">{index}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="prototype-section" id="portfolio">
        <div className="section-heading">
          <p className="eyebrow">Что видно в портфолио</p>
          <h2>Проект показывает вкус, продуктовую логику и работу с визуальной системой</h2>
        </div>
        <div className="deliverables">
          <div className="deliverable">
            <span>01</span>
            <p>Подбор палитры и материалов под настроение клиента</p>
          </div>
          <div className="deliverable">
            <span>02</span>
            <p>Интерфейс сравнения мебели и совместимости предметов</p>
          </div>
          <div className="deliverable">
            <span>03</span>
            <p>Единый стиль-гайд для гостиной, спальни, кухни и прихожей</p>
          </div>
          <div className="deliverable">
            <span>04</span>
            <p>AI-объяснение решений простым языком, без ощущения случайного выбора</p>
          </div>
        </div>
      </section>
    </main>
  )
}

function InteriorStudio({
  activeRoom,
  activeStyle,
  budget,
  isEditingScan,
  roomBrief,
  scanFile,
  setActiveRoom,
  setActiveStyle,
  setBudget,
  setIsEditingScan,
  setScanFile,
}) {
  const hasScan = Boolean(scanFile)
  const [scanTool, setScanTool] = useState('Мебель')
  const [selectedObject, setSelectedObject] = useState('Диван')
  const [itemOffsets, setItemOffsets] = useState(initialItemOffsets)
  const [viewRotation, setViewRotation] = useState(-10)

  return (
    <>
      <section className="studio-shell" id="studio" aria-label="Интерфейс AI-помощника для интерьера">
      <div className="studio-toolbar">
        <div>
          <span className="window-dot clay" />
          <span className="window-dot sage" />
          <span className="window-dot ink" />
        </div>
        <span>Проект: квартира 64 м²</span>
      </div>

      <div className="studio-layout">
        <aside className="side-panel" aria-label="Комнаты">
          <p className="panel-label">Комнаты</p>
          {rooms.map((room) => (
            <button
              className={activeRoom.id === room.id ? 'room-item active' : 'room-item'}
              key={room.id}
              onClick={() => setActiveRoom(room)}
              type="button"
            >
              <span className="room-name">{room.name}</span>
              <span className="room-meta">{room.zone}</span>
            </button>
          ))}

          <div className="budget-box">
            <p className="panel-label">Бюджет</p>
            <div className="budget-options" role="group" aria-label="Бюджет">
              {['Базовый', 'Средний', 'Премиум'].map((item) => (
                <button
                  className={budget === item ? 'budget active' : 'budget'}
                  key={item}
                  onClick={() => setBudget(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div className="workspace">
          <div className="workspace-header">
            <div>
              <p>{hasScan ? '3D scan planner' : 'AI style board'}</p>
              <h2>{activeRoom.name}</h2>
            </div>
            <span>{activeRoom.score} совпадение</span>
          </div>

          <div className="scan-panel">
            <div>
              <strong>{hasScan ? scanFile : 'Добавьте 3D-скан квартиры'}</strong>
              <span>
                {hasScan
                  ? 'AI распознал стены, окна, проходы и зоны для расстановки мебели.'
                  : 'Загрузите LiDAR/room scan, GLB, USDZ или OBJ, чтобы расставлять мебель по реальным размерам.'}
              </span>
            </div>
            <div className="scan-actions">
              <label className="scan-upload">
                <input
                  accept=".glb,.gltf,.obj,.usdz,.zip,.ply"
                  onChange={(event) => {
                    setScanFile(event.target.files?.[0]?.name || '')
                    setIsEditingScan(false)
                  }}
                  type="file"
                />
                {hasScan ? 'Заменить скан' : 'Загрузить 3D-скан'}
              </label>
              {!hasScan && (
                <button
                  className="scan-demo"
                  onClick={() => {
                    setScanFile('demo-apartment-64m2.glb')
                    setIsEditingScan(false)
                  }}
                  type="button"
                >
                  Демо-скан
                </button>
              )}
              {hasScan && (
                <button
                  className={isEditingScan ? 'scan-demo active' : 'scan-demo'}
                  onClick={() => setIsEditingScan((value) => !value)}
                  type="button"
                >
                  {isEditingScan ? 'Готово' : 'Редактировать'}
                </button>
              )}
            </div>
          </div>

          <div className={`room-preview ${activeStyle.id} ${hasScan ? 'scan-mode' : ''}`}>
            {hasScan ? (
              <ScanPreview
                activeStyle={activeStyle}
                itemOffsets={itemOffsets}
                isEditingScan={isEditingScan}
                selectedObject={selectedObject}
                setSelectedObject={setSelectedObject}
                viewRotation={viewRotation}
              />
            ) : (
              <>
                <div className="window-shape" />
                <div className="floor-rug" />
                <div className="sofa">
                  <span />
                  <span />
                </div>
                <div className="coffee-table" />
                <div className="floor-lamp" />
                <div className="plant" />
                <div className="wall-art" />
              </>
            )}
          </div>

          <div className="style-row">
            {styles.map((style) => (
              <button
                className={activeStyle.id === style.id ? 'style-card active' : 'style-card'}
                key={style.id}
                onClick={() => setActiveStyle(style)}
                type="button"
              >
                <span className="style-name">{style.name}</span>
                <span className="style-mood">{style.mood}</span>
                <span className="mini-palette" aria-hidden="true">
                  {style.colors.map((color) => (
                    <i key={color} style={{ backgroundColor: color }} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </div>

        <aside className="ai-panel">
          <div className="panel-topline">
            <span className="ai-badge">AI</span>
            <span>{activeStyle.match}% цельность</span>
          </div>

          <h3>{activeStyle.name} для всей квартиры</h3>
          <p>{activeStyle.advice}</p>

          <div className="palette-block" aria-label="Палитра">
            {activeStyle.colors.map((color) => (
              <span key={color} style={{ backgroundColor: color }} />
            ))}
          </div>

          <div className="material-list">
            {activeStyle.materials.map((material) => (
              <span key={material}>{material}</span>
            ))}
          </div>

          <div className="ai-summary">
            <span>{isEditingScan ? 'Редактор скана' : hasScan ? 'AI-расстановка' : 'Следующий шаг'}</span>
            <strong>
              {isEditingScan
                ? `${selectedObject}: выбранный объект можно переставить, AI сохранит проходы и стиль`
                : hasScan
                  ? `${activeRoom.name}: диван у светлой стены, проход 82 см, стол ближе к окну`
                  : roomBrief}
            </strong>
          </div>
        </aside>
      </div>
      </section>

      {hasScan && isEditingScan && (
        <ScanEditorModal
          activeRoom={activeRoom}
          activeStyle={activeStyle}
          scanFile={scanFile}
          scanTool={scanTool}
          selectedObject={selectedObject}
          itemOffsets={itemOffsets}
          setItemOffsets={setItemOffsets}
          setIsEditingScan={setIsEditingScan}
          setScanTool={setScanTool}
          setSelectedObject={setSelectedObject}
          setViewRotation={setViewRotation}
          viewRotation={viewRotation}
        />
      )}
    </>
  )
}

function ScanEditorModal({
  activeRoom,
  activeStyle,
  itemOffsets,
  scanFile,
  scanTool,
  selectedObject,
  setItemOffsets,
  setIsEditingScan,
  setScanTool,
  setSelectedObject,
  setViewRotation,
  viewRotation,
}) {
  return (
    <div className="scan-editor-overlay" role="dialog" aria-modal="true" aria-label="Редактор 3D-скана">
      <div className="scan-editor-window">
        <header className="scan-editor-header">
          <div>
            <p>Редактор 3D-скана</p>
            <h2>{activeRoom.name}</h2>
          </div>
          <button className="editor-close" onClick={() => setIsEditingScan(false)} type="button">
            Готово
          </button>
        </header>

        <div className="scan-editor-body">
          <div className="scan-editor-canvas">
            <ScanPreview
              activeStyle={activeStyle}
              canInteract
              itemOffsets={itemOffsets}
              isEditingScan
              selectedObject={selectedObject}
              setItemOffsets={setItemOffsets}
              setSelectedObject={setSelectedObject}
              setViewRotation={setViewRotation}
              viewRotation={viewRotation}
            />
          </div>

          <aside className="scan-editor-sidebar">
            <div className="editor-file">
              <span>Файл скана</span>
              <strong>{scanFile}</strong>
            </div>

            <div className="edit-tools expanded" aria-label="Инструменты редактирования скана">
              <div className="tool-row">
                {['Мебель', 'Стены', 'Окна', 'Проход'].map((tool) => (
                  <button
                    className={scanTool === tool ? 'tool active' : 'tool'}
                    key={tool}
                    onClick={() => setScanTool(tool)}
                    type="button"
                  >
                    {tool}
                  </button>
                ))}
              </div>
              <div className="object-row" aria-label="Объекты на плане">
                {['Диван', 'Стол', 'Хранение'].map((object) => (
                  <button
                    className={selectedObject === object ? 'object-chip active' : 'object-chip'}
                    key={object}
                    onClick={() => setSelectedObject(object)}
                    type="button"
                  >
                    {object}
                  </button>
                ))}
              </div>
              <span>{selectedObject}: можно двигать, менять размер и фиксировать от AI-замены</span>
              <div className="object-actions">
                <button
                  onClick={() => nudgeObject(setItemOffsets, selectedObject, -32, 0)}
                  type="button"
                >
                  Влево
                </button>
                <button
                  onClick={() => nudgeObject(setItemOffsets, selectedObject, 32, 0)}
                  type="button"
                >
                  Вправо
                </button>
                <button
                  onClick={() => nudgeObject(setItemOffsets, selectedObject, 0, -32)}
                  type="button"
                >
                  Вверх
                </button>
                <button
                  onClick={() => nudgeObject(setItemOffsets, selectedObject, 0, 32)}
                  type="button"
                >
                  Вниз
                </button>
                <button
                  onClick={() => rotateObject(setItemOffsets, selectedObject, -15)}
                  type="button"
                >
                  Повернуть -15
                </button>
                <button
                  onClick={() => rotateObject(setItemOffsets, selectedObject, 15)}
                  type="button"
                >
                  Повернуть +15
                </button>
              </div>
            </div>

            <div className="editor-stats">
              <button
                className="editor-reset"
                onClick={() => {
                  setItemOffsets(initialItemOffsets)
                  setViewRotation(-10)
                }}
                type="button"
              >
                Сбросить вид
              </button>
              <div>
                <strong>82 см</strong>
                <span>минимальный проход</span>
              </div>
              <div>
                <strong>3</strong>
                <span>объекта на плане</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function ScanPreview({
  activeStyle,
  canInteract = false,
  isEditingScan,
  itemOffsets = initialItemOffsets,
  selectedObject,
  setItemOffsets,
  setSelectedObject,
  setViewRotation,
  viewRotation = -10,
}) {
  const dragRef = useRef(null)
  const previewRef = useRef(null)
  const editableClass = isEditingScan ? 'editing' : ''
  const isSelected = (name) => (selectedObject === name && isEditingScan ? 'selected' : '')
  const offsetFor = (name) => itemOffsets[name] || { r: 0, x: 0, y: 0 }

  const startRotate = (event) => {
    if (!canInteract) return
    if (dragRef.current) return
    const isMiddleMouse = event.pointerType === 'mouse' && event.button === 1
    const isTouchSurface = event.pointerType !== 'mouse'
    const isSurface =
      event.target === event.currentTarget || event.target.classList?.contains('scan-grid')

    if ((!isMiddleMouse && !isTouchSurface) || (!isMiddleMouse && !isSurface)) return

    event.preventDefault()
    if (event.pointerId != null) {
      previewRef.current?.setPointerCapture(event.pointerId)
    }
    dragRef.current = {
      type: 'rotate',
      startX: event.clientX,
      startRotation: viewRotation,
    }
  }

  const startMouseRotate = (event) => {
    if (!canInteract || event.button !== 1 || dragRef.current) return
    const isSurface =
      event.target === event.currentTarget ||
      event.target.classList?.contains('scan-grid') ||
      event.target.closest?.('.scan-furniture')

    if (!isSurface) return

    event.preventDefault()
    dragRef.current = {
      type: 'rotate',
      startX: event.clientX,
      startRotation: viewRotation,
    }
  }

  const startMove = (event, objectName) => {
    if (!canInteract) {
      setSelectedObject(objectName)
      return
    }

    if (event.pointerType === 'mouse' && event.button !== 0) return

    event.preventDefault()
    event.stopPropagation()
    setSelectedObject(objectName)
    previewRef.current?.setPointerCapture(event.pointerId)
    const previewStyles = getComputedStyle(previewRef.current)
    const previewWidth = Number.parseFloat(previewStyles.width || '520')
    const previewHeight = Number.parseFloat(previewStyles.height || '260')
    const styles = getComputedStyle(event.currentTarget)
    const baseLeft = Number.parseFloat(styles.left || '0')
    const baseTop = Number.parseFloat(styles.top || '0')
    const itemWidth = Number.parseFloat(styles.width || '80')
    const itemHeight = Number.parseFloat(styles.height || '60')
    const freePad = canInteract ? 160 : 16
    dragRef.current = {
      bounds: {
        maxX: Math.max(180, previewWidth - baseLeft - itemWidth + freePad),
        maxY: Math.max(140, previewHeight - baseTop - itemHeight + freePad),
        minX: Math.min(-180, -baseLeft - freePad),
        minY: Math.min(-140, -baseTop - freePad),
      },
      objectName,
      rotation: viewRotation,
      startOffset: offsetFor(objectName),
      startX: event.clientX,
      startY: event.clientY,
      type: 'move',
    }
  }

  const updateDrag = (event) => {
    if (!dragRef.current) return

    const drag = dragRef.current

    if (drag.type === 'rotate') {
      setViewRotation?.(drag.startRotation + (event.clientX - drag.startX) / 2)
      return
    }

    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY
    const angle = ((drag.rotation || 0) * Math.PI) / 180
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const planeDeltaX = deltaX * cos + deltaY * sin
    const planeDeltaY = (-deltaX * sin + deltaY * cos) / 0.62
    const nextX = Math.max(drag.bounds.minX, Math.min(drag.bounds.maxX, drag.startOffset.x + planeDeltaX / 1.05))
    const nextY = Math.max(drag.bounds.minY, Math.min(drag.bounds.maxY, drag.startOffset.y + planeDeltaY / 1.05))

    setItemOffsets?.((current) => ({
      ...current,
      [drag.objectName]: { ...(current[drag.objectName] || { r: 0 }), x: nextX, y: nextY },
    }))
  }

  const stopDrag = (event) => {
    if (!dragRef.current) return
    if (event.pointerId != null && previewRef.current?.hasPointerCapture?.(event.pointerId)) {
      previewRef.current.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
  }

  return (
    <div
      className={`scan-preview ${editableClass} ${canInteract ? 'can-interact' : ''}`}
      aria-label="3D-план квартиры с расстановкой мебели"
      onPointerCancel={stopDrag}
      onPointerDown={startRotate}
      onPointerMove={updateDrag}
      onPointerUp={stopDrag}
      onAuxClick={(event) => event.preventDefault()}
      onMouseDown={startMouseRotate}
      onMouseMove={updateDrag}
      onMouseUp={stopDrag}
      ref={previewRef}
      style={{ '--scan-rotate': `${viewRotation}deg` }}
    >
      <div className="scan-grid" />
      <div className="scan-wall wall-a" />
      <div className="scan-wall wall-b" />
      <div className="scan-wall wall-c" />
      <div className="scan-wall wall-d" />
      <div className="scan-window">окно</div>
      <div className="scan-door">дверь</div>
      <button
        className={`scan-furniture scan-sofa ${isSelected('Диван')}`}
        onPointerDown={(event) => startMove(event, 'Диван')}
        style={{
          '--item-x': `${offsetFor('Диван').x}px`,
          '--item-y': `${offsetFor('Диван').y}px`,
          '--item-rotate': `${offsetFor('Диван').r}deg`,
          backgroundColor: activeStyle.colors[1],
        }}
        type="button"
      >
        <span className="furniture-label">диван</span>
        <span className="sofa-cushion cushion-a" />
        <span className="sofa-cushion cushion-b" />
        <span className="sofa-arm arm-left" />
        <span className="sofa-arm arm-right" />
      </button>
      <button
        className={`scan-furniture scan-table ${isSelected('Стол')}`}
        onPointerDown={(event) => startMove(event, 'Стол')}
        style={{
          '--item-x': `${offsetFor('Стол').x}px`,
          '--item-y': `${offsetFor('Стол').y}px`,
          '--item-rotate': `${offsetFor('Стол').r}deg`,
          backgroundColor: activeStyle.colors[2],
        }}
        type="button"
      >
        <span className="furniture-label">стол</span>
        <span className="table-shine" />
      </button>
      <button
        className={`scan-furniture scan-storage ${isSelected('Хранение')}`}
        onPointerDown={(event) => startMove(event, 'Хранение')}
        style={{
          '--item-x': `${offsetFor('Хранение').x}px`,
          '--item-y': `${offsetFor('Хранение').y}px`,
          '--item-rotate': `${offsetFor('Хранение').r}deg`,
          backgroundColor: activeStyle.colors[3],
        }}
        type="button"
      >
        <span className="furniture-label">хранение</span>
        <span className="storage-line line-a" />
        <span className="storage-line line-b" />
        <span className="storage-line line-c" />
      </button>
      <div className="scan-route">проход 82 см</div>
      <div className="scan-badge">3D scan</div>
      {isEditingScan && <div className="edit-hint">средняя кнопка: вращение 360</div>}
    </div>
  )
}

function rotateObject(setItemOffsets, objectName, delta) {
  setItemOffsets((current) => {
    const item = current[objectName] || { r: 0, x: 0, y: 0 }
    return {
      ...current,
      [objectName]: {
        ...item,
        r: item.r + delta,
      },
    }
  })
}

function nudgeObject(setItemOffsets, objectName, x, y) {
  setItemOffsets((current) => {
    const item = current[objectName] || { r: 0, x: 0, y: 0 }
    return {
      ...current,
      [objectName]: {
        ...item,
        x: item.x + x,
        y: item.y + y,
      },
    }
  })
}

export default App
