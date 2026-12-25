'use strict';

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;

// ---- Skins ----
// Cada skin define su paleta (`colors`, índice = tipo de pieza), los colores del
// título y `paint(context, color, size)`, que dibuja un bloque con origen en (0,0).
// Los colores de la página viven en style.css bajo [data-skin="…"].

// Textura 10×10 del skin pixel: L = luz, D = sombra, K = contorno, · = color base
const PIXEL_TEXTURE = [
  'KKKKKKKKKK',
  'KLLLLLLL·K',
  'KLLL····DK',
  'KLL··D··DK',
  'KL··D·D·DK',
  'KL·D·D··DK',
  'KL··D··DDK',
  'KL····DDDK',
  'K·DDDDDDDK',
  'KKKKKKKKKK',
];
const PIXEL_SHADES = {
  L: 'rgba(255,255,255,0.45)',
  D: 'rgba(0,0,0,0.25)',
  K: 'rgba(0,0,0,0.6)',
};

const SKINS = {
  retro: {
    title: ['#4dd0e1', '#ffd54f', '#ba68c8', '#81c784', '#e57373', '#7986cb'],
    colors: [
      null,
      '#4dd0e1', // I - cyan
      '#ffd54f', // O - yellow
      '#ba68c8', // T - purple
      '#81c784', // S - green
      '#e57373', // Z - red
      '#90caf9', // J - azul pálido
      '#ffb74d', // L - orange
      '#f06292', // + - rosa
      '#dce775', // U - lima
      '#4db6ac', // Y - teal
      '#fff176', // single - dorado (recompensa)
      '#a1887f', // 3×3 hueca - marrón grisáceo (reto)
    ],
    paint(context, color, size) {
      context.fillStyle = color;
      context.fillRect(1, 1, size - 2, size - 2);
      // highlight
      context.fillStyle = 'rgba(255,255,255,0.12)';
      context.fillRect(1, 1, size - 2, 4);
    },
  },
  neon: {
    darkOnly: true, // siempre fondo negro: ignora el tema claro
    title: ['#00f0ff', '#ffe600', '#c04dff', '#39ff14', '#ff3131', '#3d7bff'],
    colors: [
      null,
      '#00f0ff', '#ffe600', '#c04dff', '#39ff14', '#ff3131', '#3d7bff',
      '#ff8a00', '#ff2fd0', '#ccff00', '#00ffb3', '#fff799', '#b8b8d0',
    ],
    paint(context, color, size) {
      context.globalAlpha = 0.25;
      context.fillStyle = color;
      context.fillRect(3, 3, size - 6, size - 6);
      context.globalAlpha = 1;
      context.shadowColor = color;
      context.shadowBlur = 10;
      context.strokeStyle = color;
      context.lineWidth = 2;
      context.strokeRect(4, 4, size - 8, size - 8);
      context.shadowBlur = 0;
      // núcleo claro del tubo
      context.strokeStyle = 'rgba(255,255,255,0.55)';
      context.lineWidth = 0.75;
      context.strokeRect(4, 4, size - 8, size - 8);
    },
  },
  pastel: {
    ghostAlpha: 0.45, // con 0.2 apenas se distingue sobre fondo claro
    title: ['#a0e3ec', '#fbe29a', '#d3b5ec', '#b2e0b4', '#f6aeb0', '#aac4f5'],
    colors: [
      null,
      '#a0e3ec', '#fbe29a', '#d3b5ec', '#b2e0b4', '#f6aeb0', '#aac4f5',
      '#fcc8a0', '#f7b2d4', '#dfe99a', '#9ad6c4', '#fff3b0', '#cdb9ab',
    ],
    paint(context, color, size) {
      context.beginPath();
      context.roundRect(1.5, 1.5, size - 3, size - 3, 8);
      context.fillStyle = color;
      context.fill();
      context.strokeStyle = 'rgba(60,40,80,0.2)';
      context.lineWidth = 1;
      context.stroke();
      // brillo suave
      context.beginPath();
      context.roundRect(6, 5, size - 12, 5, 2.5);
      context.fillStyle = 'rgba(255,255,255,0.5)';
      context.fill();
    },
  },
  pixel: {
    title: ['#3cbcfc', '#f8d800', '#a044d8', '#38b838', '#e03828', '#3858e8'],
    colors: [
      null,
      '#3cbcfc', '#f8d800', '#a044d8', '#38b838', '#e03828', '#3858e8',
      '#f88018', '#f858a8', '#a8e018', '#008888', '#fcf0a0', '#907058',
    ],
    paint(context, color, size) {
      context.fillStyle = color;
      context.fillRect(0, 0, size, size);
      const px = size / PIXEL_TEXTURE.length;
      PIXEL_TEXTURE.forEach((row, r) => [...row].forEach((key, c) => {
        if (!PIXEL_SHADES[key]) return;
        context.fillStyle = PIXEL_SHADES[key];
        context.fillRect(c * px, r * px, px, px);
      }));
    },
  },
};
const DEFAULT_SKIN = 'retro';

const PIECES = [
  null,
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], // I
  [[2,2],[2,2]],                               // O
  [[0,3,0],[3,3,3],[0,0,0]],                  // T
  [[0,4,4],[4,4,0],[0,0,0]],                  // S
  [[5,5,0],[0,5,5],[0,0,0]],                  // Z
  [[6,0,0],[6,6,6],[0,0,0]],                  // J
  [[0,0,7],[7,7,7],[0,0,0]],                  // L
  [[0,8,0],[8,8,8],[0,8,0]],                  // + (pentominó)
  [[9,0,9],[9,9,9],[0,0,0]],                  // U (pentominó)
  [[0,0,0,0],[10,10,10,10],[0,10,0,0],[0,0,0,0]], // Y (pentominó)
  [[11]],                                     // single 1×1 (recompensa tras Tetris)
  [[12,12,12],[12,0,12],[12,12,12]],          // 3×3 hueca (reto)
];

const STANDARD_TYPES = [1, 2, 3, 4, 5, 6, 7];
const SPECIAL_TYPES = [8, 9, 10, 12]; // aparecen ocasionalmente
const SPECIAL_CHANCE = 0.4;           // probabilidad de que salga una pieza especial
const SINGLE_TYPE = 11;

const LINE_SCORES = [0, 100, 300, 500, 800];
const MAX_START_LEVEL = 10;

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayScore = document.getElementById('overlay-score');
const restartBtn = document.getElementById('restart-btn');
const menuMain = document.getElementById('menu-main');
const menuControls = document.getElementById('menu-controls');
const resumeBtn = document.getElementById('resume-btn');
const controlsBtn = document.getElementById('controls-btn');
const backBtn = document.getElementById('back-btn');
const startLevelEl = document.getElementById('start-level');
const nameForm = document.getElementById('name-form');
const nameLabel = document.getElementById('name-label');
const nameInput = document.getElementById('name-input');
const recordsEl = document.getElementById('records');
const recordsBody = document.getElementById('records-body');
const bestComboEl = document.getElementById('best-combo');
const maxLinesEl = document.getElementById('max-lines');
const resetRecordsBtn = document.getElementById('reset-records');

let board, current, next, score, lines, level, paused, gameOver, lastTime, dropAccum, dropInterval, animId, rewardPending;
let startLevel = 1;         // nivel inicial de la partida en curso
let selectedStartLevel = 1; // elegido en el menú; se aplica en el próximo init()
const heldInMenu = new Set(); // teclas pulsadas con el menú abierto
let combo; // piezas consecutivas que han limpiado al menos una línea
let started = false; // false mientras se muestra la pantalla de inicio

function createBoard() {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
}

function makePiece(type) {
  const shape = PIECES[type].map(row => [...row]);
  return { type, shape, x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

function pickFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomPiece() {
  const pool = Math.random() < SPECIAL_CHANCE ? SPECIAL_TYPES : STANDARD_TYPES;
  return makePiece(pickFrom(pool));
}

function collide(shape, ox, oy) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c;
      const ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotateCW(shape) {
  const rows = shape.length, cols = shape[0].length;
  const result = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      result[c][rows - 1 - r] = shape[r][c];
  return result;
}

function tryRotate() {
  const rotated = rotateCW(current.shape);
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y)) {
      current.shape = rotated;
      current.x += kick;
      return;
    }
  }
}

function merge() {
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c] && current.y + r >= 0)
        board[current.y + r][current.x + c] = current.shape[r][c];
}

function dropIntervalFor(lvl) {
  return Math.max(100, 1000 - (lvl - 1) * 90);
}

function clearLines() {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every(v => v !== 0)) {
      board.splice(r, 1);
      board.unshift(new Array(COLS).fill(0));
      cleared++;
      r++;
    }
  }
  if (cleared) {
    if (cleared === 4) rewardPending = true; // Tetris → próxima pieza single
    lines += cleared;
    score += (LINE_SCORES[cleared] || 0) * level;
    level = startLevel + Math.floor(lines / 10);
    dropInterval = dropIntervalFor(level);
    combo++;
    updateStats();
    updateHUD();
  } else {
    combo = 0;
  }
}

function ghostY() {
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1)) gy++;
  return gy;
}

function hardDrop() {
  const gy = ghostY();
  score += (gy - current.y) * 2;
  current.y = gy;
  lockPiece();
}

function softDrop() {
  if (!collide(current.shape, current.x, current.y + 1)) {
    current.y++;
    score += 1;
    updateHUD();
  } else {
    lockPiece();
  }
}

function lockPiece() {
  merge();
  clearLines();
  spawn();
}

function spawn() {
  current = next;
  next = rewardPending ? makePiece(SINGLE_TYPE) : randomPiece();
  rewardPending = false;
  if (collide(current.shape, current.x, current.y)) {
    endGame();
  }
  drawNext();
}

function updateHUD() {
  scoreEl.textContent = score.toLocaleString();
  linesEl.textContent = lines;
  levelEl.textContent = level;
}

// Cada bloque se pinta una vez por skin/color/tamaño y se reutiliza como sprite:
// aplicar shadowBlur a cientos de bloques por frame sería muy costoso.
const SPRITE_PAD = 12; // margen para que el glow sobresalga de la celda
const sprites = new Map();

function getSprite(colorIndex, size) {
  const key = `${skinName}:${colorIndex}:${size}`;
  let sprite = sprites.get(key);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = size + SPRITE_PAD * 2;
    const sctx = sprite.getContext('2d');
    sctx.translate(SPRITE_PAD, SPRITE_PAD);
    const skin = SKINS[skinName];
    skin.paint(sctx, skin.colors[colorIndex], size);
    sprites.set(key, sprite);
  }
  return sprite;
}

function drawBlock(context, x, y, colorIndex, size, alpha) {
  if (!colorIndex) return;
  context.globalAlpha = alpha ?? 1;
  context.drawImage(getSprite(colorIndex, size), x * size - SPRITE_PAD, y * size - SPRITE_PAD);
  context.globalAlpha = 1;
}

function drawGrid() {
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 0.5;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * BLOCK, 0);
    ctx.lineTo(c * BLOCK, ROWS * BLOCK);
    ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * BLOCK);
    ctx.lineTo(COLS * BLOCK, r * BLOCK);
    ctx.stroke();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  // board
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      drawBlock(ctx, c, r, board[r][c], BLOCK);

  if (!current) return; // pantalla de inicio: aún no hay pieza

  // ghost
  const gy = ghostY();
  const ghostAlpha = SKINS[skinName].ghostAlpha ?? 0.2;
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        drawBlock(ctx, current.x + c, gy + r, current.shape[r][c], BLOCK, ghostAlpha);

  // current piece
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      drawBlock(ctx, current.x + c, current.y + r, current.shape[r][c], BLOCK);
}

function drawNext() {
  const NB = 30;
  nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
  const shape = next.shape;
  const offX = Math.floor((4 - shape[0].length) / 2);
  const offY = Math.floor((4 - shape.length) / 2);
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++)
      drawBlock(nextCtx, offX + c, offY + r, shape[r][c], NB);
}

// ---- Records ----
const RECORDS_KEY = 'tetris-records';
const NAME_KEY = 'tetris-player-name';
const MAX_RECORDS = 5;
const DEFAULT_NAME = 'Jugador';

let records = loadRecords();
let currentRecord = null; // entrada del top de la partida recién terminada

function loadRecords() {
  const toCount = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  let data = null;
  try { data = JSON.parse(localStorage.getItem(RECORDS_KEY)); } catch {}
  const top = Array.isArray(data?.top) ? data.top : [];
  return {
    top: top
      .map(r => ({ name: String(r?.name || DEFAULT_NAME), score: toCount(r?.score) }))
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_RECORDS),
    bestCombo: toCount(data?.bestCombo),
    maxLines: toCount(data?.maxLines),
  };
}

function saveRecords() {
  try { localStorage.setItem(RECORDS_KEY, JSON.stringify(records)); } catch {}
}

// Se llama en cada limpieza para conservar las marcas aunque se abandone la partida
function updateStats() {
  if (combo <= records.bestCombo && lines <= records.maxLines) return;
  records.bestCombo = Math.max(records.bestCombo, combo);
  records.maxLines = Math.max(records.maxLines, lines);
  saveRecords();
}

function loadPlayerName() {
  try { return localStorage.getItem(NAME_KEY) || ''; } catch { return ''; }
}

// Añade la puntuación al top si entra; en empate queda detrás de la más antigua
function addRecord(name) {
  if (score <= 0) return null;
  let pos = records.top.findIndex(r => score > r.score);
  if (pos === -1) pos = records.top.length;
  if (pos >= MAX_RECORDS) return null;
  const entry = { name: name || DEFAULT_NAME, score };
  records.top.splice(pos, 0, entry);
  records.top.length = Math.min(records.top.length, MAX_RECORDS);
  saveRecords();
  return entry;
}

function renderRecords() {
  recordsBody.replaceChildren(...Array.from({ length: MAX_RECORDS }, (_, i) => {
    const entry = records.top[i];
    const row = document.createElement('tr');
    if (entry && entry === currentRecord) row.className = 'current-record';
    for (const text of [i + 1, entry ? entry.name : '—', entry ? entry.score.toLocaleString() : '—']) {
      const cell = document.createElement('td');
      cell.textContent = text;
      row.append(cell);
    }
    return row;
  }));
  bestComboEl.textContent = records.bestCombo;
  maxLinesEl.textContent = records.maxLines;
  const empty = !records.top.length && !records.bestCombo && !records.maxLines;
  resetRecordsBtn.classList.toggle('hidden', empty);
  disarmReset();
}

function disarmReset() {
  resetRecordsBtn.classList.remove('armed');
  resetRecordsBtn.textContent = 'Borrar records';
}

// Vista principal del overlay, compartida por INICIO, PAUSA y GAME OVER
function showMenu() {
  const inPause = started && !gameOver;
  overlayTitle.textContent = !started ? 'RECORDS' : gameOver ? 'GAME OVER' : 'PAUSA';
  overlayScore.textContent = gameOver ? `Puntuación: ${score.toLocaleString()}` : '';
  restartBtn.textContent = started ? 'Reiniciar' : 'Jugar';
  restartBtn.classList.toggle('primary', !inPause);
  resumeBtn.classList.toggle('hidden', !inPause);
  controlsBtn.classList.toggle('hidden', !inPause);
  nameForm.classList.add('hidden');
  recordsEl.classList.toggle('hidden', inPause);
  if (inPause) resetRecordsBtn.classList.add('hidden');
  else renderRecords();
  menuMain.classList.remove('hidden');
  menuControls.classList.add('hidden');
  overlay.classList.remove('hidden');
}

function showControls() {
  overlayTitle.textContent = 'CONTROLES';
  menuMain.classList.add('hidden');
  menuControls.classList.remove('hidden');
  backBtn.focus();
}

function hideControls() {
  showMenu();
  controlsBtn.focus();
}

function changeStartLevel(delta) {
  selectedStartLevel = Math.min(MAX_START_LEVEL, Math.max(1, selectedStartLevel + delta));
  startLevelEl.textContent = selectedStartLevel;
}

function showStart() {
  board = createBoard();
  draw();
  showMenu();
  restartBtn.focus();
}

function endGame() {
  gameOver = true;
  cancelAnimationFrame(animId);
  // Se guarda ya con el último nombre usado; el formulario solo lo edita
  const name = loadPlayerName();
  currentRecord = addRecord(name);
  showMenu();
  if (currentRecord) {
    nameLabel.textContent = `¡Nuevo récord! Puesto n.º ${records.top.indexOf(currentRecord) + 1}`;
    nameInput.value = name;
    nameForm.classList.remove('hidden');
    nameInput.focus();
    nameInput.select();
  }
}

nameInput.addEventListener('keydown', e => {
  // Evita que un hard drop repetido al morir borre el nombre preseleccionado
  if (e.code === 'Space' && nameInput.selectionStart === 0) e.preventDefault();
});

nameInput.addEventListener('input', () => {
  if (!currentRecord) return;
  const name = nameInput.value.trim();
  currentRecord.name = name || DEFAULT_NAME;
  try { localStorage.setItem(NAME_KEY, name); } catch {}
  saveRecords();
  renderRecords();
});

nameForm.addEventListener('submit', e => {
  e.preventDefault();
  nameForm.classList.add('hidden');
});

// Borrado en dos clics para evitar pérdidas accidentales
resetRecordsBtn.addEventListener('click', () => {
  if (!resetRecordsBtn.classList.contains('armed')) {
    resetRecordsBtn.classList.add('armed');
    resetRecordsBtn.textContent = '¿Seguro? Pulsa otra vez';
    return;
  }
  records = { top: [], bestCombo: 0, maxLines: 0 };
  currentRecord = null;
  saveRecords();
  nameForm.classList.add('hidden');
  renderRecords();
});

resetRecordsBtn.addEventListener('blur', disarmReset);

function isPlaying() {
  return started && !paused && !gameOver;
}

function togglePause() {
  if (!started || gameOver) return;
  paused = !paused;
  if (!paused) {
    overlay.classList.add('hidden');
    lastTime = performance.now();
    loop(lastTime);
  } else {
    cancelAnimationFrame(animId);
    showMenu();
    resumeBtn.focus();
  }
}

function loop(ts) {
  const dt = ts - lastTime;
  lastTime = ts;
  dropAccum += dt;
  if (dropAccum >= dropInterval) {
    dropAccum = 0;
    if (!collide(current.shape, current.x, current.y + 1)) {
      current.y++;
    } else {
      lockPiece();
    }
  }
  draw();
  if (gameOver) return; // endGame() no puede cancelar el frame en curso: no reprogramar
  animId = requestAnimationFrame(loop);
}

function init() {
  started = true;
  currentRecord = null;
  combo = 0;
  board = createBoard();
  score = 0;
  lines = 0;
  startLevel = selectedStartLevel;
  level = startLevel;
  paused = false;
  gameOver = false;
  dropInterval = dropIntervalFor(level);
  dropAccum = 0;
  lastTime = performance.now();
  rewardPending = false;
  next = randomPiece();
  spawn();
  updateHUD();
  overlay.classList.add('hidden');
  cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

document.addEventListener('keydown', e => {
  if (e.target === nameInput) return; // escribiendo el nombre del récord
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (e.repeat) return; // mantenerla pulsada no debe alternar la pausa
    const inControls = paused && !menuControls.classList.contains('hidden');
    if (e.code === 'Escape' && inControls) hideControls();
    else togglePause();
    return;
  }
  if (!isPlaying()) { heldInMenu.add(e.code); return; }
  // Una tecla que ya venía pulsada desde el menú no actúa hasta soltarla y volver a pulsarla
  if (e.repeat && heldInMenu.has(e.code)) { e.preventDefault(); return; }
  heldInMenu.delete(e.code);
  switch (e.code) {
    case 'ArrowLeft':
      if (!collide(current.shape, current.x - 1, current.y)) current.x--;
      break;
    case 'ArrowRight':
      if (!collide(current.shape, current.x + 1, current.y)) current.x++;
      break;
    case 'ArrowDown':
      softDrop();
      break;
    case 'ArrowUp':
    case 'KeyX':
      tryRotate();
      break;
    case 'Space':
      e.preventDefault();
      hardDrop();
      break;
  }
  updateHUD();
});

restartBtn.addEventListener('click', init);
resumeBtn.addEventListener('click', togglePause);
controlsBtn.addEventListener('click', showControls);
backBtn.addEventListener('click', hideControls);
document.getElementById('level-down').addEventListener('click', () => changeStartLevel(-1));
document.getElementById('level-up').addEventListener('click', () => changeStartLevel(1));

// ---- Apariencia: tema claro/oscuro + skin ----
const themeToggle = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');
const skinPicker = document.getElementById('skin-picker');
const skinToggle = document.getElementById('skin-toggle');
const skinCurrent = document.getElementById('skin-current');
const skinList = document.getElementById('skin-list');
const skinOptions = [...skinList.children];
const titleLetters = document.querySelectorAll('.title span');

function loadPref(key, isValid, fallback) {
  try {
    const value = localStorage.getItem(key);
    return isValid(value) ? value : fallback;
  } catch { return fallback; }
}

function savePref(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

let themeName = loadPref('theme', v => v === 'light' || v === 'dark', 'dark');
let skinName = loadPref('skin', v => v !== null && Object.hasOwn(SKINS, v), DEFAULT_SKIN);
let gridColor = '#22222e';

function applyAppearance() {
  const root = document.documentElement;
  const skin = SKINS[skinName];
  const isLight = themeName === 'light' && !skin.darkOnly;
  root.dataset.skin = skinName;
  root.dataset.theme = isLight ? 'light' : 'dark';
  gridColor = getComputedStyle(root).getPropertyValue('--grid').trim() || gridColor;

  themeToggle.disabled = Boolean(skin.darkOnly);
  themeToggle.setAttribute('aria-pressed', String(isLight));
  themeLabel.textContent = isLight ? 'Claro' : 'Oscuro';
  skinOptions.forEach(option => {
    const selected = option.dataset.setSkin === skinName;
    option.setAttribute('aria-selected', String(selected));
    if (selected) skinCurrent.textContent = option.textContent;
  });
  titleLetters.forEach((el, i) => el.style.setProperty('--c', skin.title[i]));

  // repinta también en inicio / pausa / game over
  if (board) draw();
  if (next) drawNext();
}

themeToggle.addEventListener('click', () => {
  themeName = themeName === 'light' ? 'dark' : 'light';
  savePref('theme', themeName);
  applyAppearance();
  themeToggle.blur(); // evita que Space reactive el botón
});

// ---- Desplegable de skins ----
const isSkinMenuOpen = () => !skinList.classList.contains('hidden');

function setSkinMenuOpen(open) {
  skinList.classList.toggle('hidden', !open);
  skinToggle.setAttribute('aria-expanded', String(open));
}

function openSkinMenu() {
  setSkinMenuOpen(true);
  skinOptions.find(option => option.dataset.setSkin === skinName).focus();
}

function closeSkinMenu() {
  setSkinMenuOpen(false);
  // Jugando se suelta el foco para que el teclado vuelva a la partida
  if (isPlaying()) skinToggle.blur();
  else skinToggle.focus();
}

function chooseSkin(option) {
  skinName = option.dataset.setSkin;
  savePref('skin', skinName);
  applyAppearance();
  closeSkinMenu();
}

skinToggle.addEventListener('click', () => (isSkinMenuOpen() ? closeSkinMenu() : openSkinMenu()));
skinOptions.forEach(option => option.addEventListener('click', () => chooseSkin(option)));

skinPicker.addEventListener('keydown', e => {
  const isAccept = e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space';
  if (isAccept && e.repeat) e.preventDefault(); // mantenerla pulsada no debe reabrir ni elegir
  if (!isSkinMenuOpen()) {
    if (!isPlaying() && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) {
      e.preventDefault();
      openSkinMenu();
    }
    return;
  }

  // Con la lista abierta el teclado es suyo: ni mueve piezas ni alterna la pausa
  e.stopPropagation();
  heldInMenu.add(e.code);
  const index = skinOptions.indexOf(document.activeElement);
  const last = skinOptions.length - 1;
  let target;
  switch (e.code) {
    case 'ArrowDown': target = Math.min(last, index + 1); break;
    case 'ArrowUp': target = Math.max(0, index - 1); break;
    case 'Home': target = 0; break;
    case 'End': target = last; break;
    case 'Escape':
      e.preventDefault();
      closeSkinMenu();
      return;
    default:
      if (isAccept && index !== -1) {
        e.preventDefault();
        if (!e.repeat) chooseSkin(skinOptions[index]);
      }
      return;
  }
  e.preventDefault();
  skinOptions[target].focus();
});

// Se cierra al hacer clic fuera o al salir el foco (Tab, formulario de récord…)
document.addEventListener('pointerdown', e => {
  if (!skinPicker.contains(e.target)) setSkinMenuOpen(false);
});
skinPicker.addEventListener('focusout', e => {
  if (e.relatedTarget && !skinPicker.contains(e.relatedTarget)) setSkinMenuOpen(false);
});

applyAppearance();
showStart();
