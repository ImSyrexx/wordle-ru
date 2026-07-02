// Wordle на русском для M5Stack Cardputer (Bruce JS).
// Ввод: стрелки (; , . /) двигают курсор по буквам, Enter выбирает,
//        ` (backquote) — выход. Ячейки < = стереть, OK = проверить слово.

var ALPHA = "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ";  // 32 буквы, без Ё
var WORDS = [
  "КНИГА","ВОДКА","КОШКА","МЫШКА","ГОРОД","ПАРУС","МОРОЗ","ЗАМОК",
  "СТЕНА","ДВЕРЬ","ЛАМПА","ОЗЕРО","ТРАВА","ВЕТЕР","ПТИЦА","РЫБКА",
  "ВОЛОС","РУКАВ","ПАЛЕЦ","ГЛАЗА","КРОВЬ","КОСТЬ","САХАР","ПЕРЕЦ",
  "МАСЛО","ЛОЖКА","ВИЛКА","НОЖИК","ЧАШКА","БОКАЛ","КОРОБ","СУМКА",
  "РУБЛЬ","БАНКА","РЫНОК","УЛИЦА","САДИК","БЕРЕГ","ВОЛНА","ПЕСОК",
  "СКАЛА","ТРОПА","КРЫША","КОМОД","ДИВАН","ПОЛКА","КОВЕР","СВЕЧА",
  "ОГОНЬ","ПЕПЕЛ","УГОЛЬ","ДРОВА","ТОПОР","МОЛОТ","ГАЙКА","ТРУБА",
  "ЭКРАН","СТОЛБ","ГОСТЬ","НОЧКА","ЗЕБРА","СЛОВО","БУКВА","ЦИФРА",
  "ДОСКА","РУЧКА","БАРАН","ГУСАК","ФИЛИН","СОКОЛ","ВОРОН","ГАЛКА",
  "ДОЖДЬ","ТУЧКА","ГРОЗА","ЗАРЯД","ДЫМОК","ИСКРА","ПЛАМЯ","ХОЛОД",
  "ВЕСНА","ОСЕНЬ","МЕСЯЦ","ЛЕСОК","ЛИЛИЯ","ГРИБЫ","ЯГОДА","ГРУША",
  "СЛИВА","ВИШНЯ","АРБУЗ","ЛИМОН","БАНАН","ОРЕХИ","ЗЕРНО","БУЛКА",
  "БАТОН","ПИРОГ","БЛИНЫ","СЫРОК","КЕФИР","БЛЮДО","ШТАНЫ","ТКАНЬ"
];

var ROWS = 6, COLS = 5;

// ---- цвета
var C_BG      = display.color(0, 0, 0);
var C_EMPTY   = display.color(25, 25, 25);
var C_BORDER  = display.color(70, 70, 70);
var C_ABSENT  = display.color(70, 70, 70);
var C_PRESENT = display.color(200, 170, 0);
var C_CORRECT = display.color(0, 170, 0);
var C_TEXT    = display.color(255, 255, 255);
var C_CURSOR  = display.color(0, 220, 255);
var C_KEY     = display.color(40, 40, 55);
var C_DEL     = display.color(120, 60, 0);
var C_OK      = display.color(0, 70, 130);

// ---- геометрия доски (слева)
var BX = 2, BY = 4, TW = 18, TH = 18, TG = 2;
function tileX(c) { return BX + c * (TW + TG); }
function tileY(r) { return BY + r * (TH + TG); }

// ---- геометрия клавиатуры (справа): 32 буквы + "<" + "OK" = 34 ячейки
var CELLN = 34;
var PX = 108, PY = 2, PCOLS = 4, PCW = 32, PCH = 13, PG = 1;
function cellX(i) { return PX + (i % PCOLS) * (PCW + PG); }
function cellY(i) { return PY + Math.floor(i / PCOLS) * (PCH + PG); }
function cellLabel(i) {
  if (i < 32) return ALPHA.charAt(i);
  if (i == 32) return "<";
  return "OK";
}

// ---- состояние
var target = "";
var guessWords = ["", "", "", "", "", ""];
var guessCols  = [null, null, null, null, null, null];
var nGuess = 0;
var cur = "";
var cursor = 0;
var over = false;
var keyState = [];  // 0 неизв, 1 нет, 2 есть, 3 точно

function stateColor(s) {
  if (s == 3) return C_CORRECT;
  if (s == 2) return C_PRESENT;
  if (s == 1) return C_ABSENT;
  return C_KEY;
}

function contains(arr, ch) {
  if (!arr) return false;
  for (var i = 0; i < arr.length; i++) if (arr[i] == ch) return true;
  return false;
}

// Собственный шрифт 5x7 для кириллицы (встроенный шрифт Bruce её не рисует).
// Порядок строго совпадает с ALPHA. 35 символов = 7 рядов по 5 бит.
var FONT = [
  "01110100011000111111100011000110001", // А
  "11111100001000011110100011000111110", // Б
  "11110100011000111110100011000111110", // В
  "11111100001000010000100001000010000", // Г
  "00110010100101001010010101111110001", // Д
  "11111100001000011110100001000011111", // Е
  "10101101011010111111101011010110101", // Ж
  "11110000010000101110000010000111110", // З
  "10001100111010110101110011000110001", // И
  "01010100011001110101110011000110001", // Й
  "10001100101010011000101001001010001", // К
  "00110010100101001010010100101010011", // Л
  "10001110111010110101100011000110001", // М
  "10001100011000111111100011000110001", // Н
  "01110100011000110001100011000101110", // О
  "11111100011000110001100011000110001", // П
  "11110100011000111110100001000010000", // Р
  "01110100011000010000100001000101110", // С
  "11111001000010000100001000010000100", // Т
  "10001100010101000100001000010000100", // У
  "00100011101010110101011100010000100", // Ф
  "10001100010101000100010101000110001", // Х
  "10001100011000110001100011111100001", // Ц
  "10001100011000101111000010000100001", // Ч
  "10101101011010110101101011010111111", // Ш
  "10101101011010110101101011111100001", // Щ
  "11000010000100001100010100101001100", // Ъ
  "10001100011000111001101011010111001", // Ы
  "10000100001000011000101001010011000", // Ь
  "11110000010000100111000010000111110", // Э
  "10010101011010111101101011010110010", // Ю
  "01111100011000101111001010100110001"  // Я
];

function drawGlyphIdx(idx, x, y, scale, col) {
  var g = FONT[idx];
  for (var r = 0; r < 7; r++) {
    for (var c = 0; c < 5; c++) {
      if (g.charAt(r * 5 + c) == "1") {
        display.drawFillRect(x + c * scale, y + r * scale, scale, scale, col);
      }
    }
  }
}

function drawCharC(ch, x, y, scale, col) {
  var idx = ALPHA.indexOf(ch);
  if (idx >= 0) {
    drawGlyphIdx(idx, x, y, scale, col);
  } else {
    display.setTextSize(scale);
    display.setTextColor(col);
    display.drawString(ch, x, y);
  }
}

function drawTextC(txt, x, y, scale, col) {
  var pen = x;
  for (var i = 0; i < txt.length; i++) {
    drawCharC(txt.charAt(i), pen, y, scale, col);
    pen += 6 * scale;
  }
}

function drawCentered(txt, cx, cy, size, col) {
  var w = txt.length * 6 * size;
  var h = 7 * size;
  drawTextC(txt, Math.floor(cx - w / 2), Math.floor(cy - h / 2), size, col);
}

// ---- отрисовка одной строки доски
function drawTile(r, c) {
  var x = tileX(c), y = tileY(r);
  var bg = C_EMPTY, letter = "", border = true;
  if (r < nGuess) {
    bg = stateColor(guessCols[r][c]);
    letter = guessWords[r].charAt(c);
    border = false;
  } else if (r == nGuess) {
    letter = c < cur.length ? cur.charAt(c) : "";
  }
  display.drawFillRect(x, y, TW, TH, bg);
  if (border) display.drawRect(x, y, TW, TH, C_BORDER);
  if (letter != "") drawCentered(letter, x + TW / 2, y + TH / 2, 2, C_TEXT);
}

function drawRow(r) {
  for (var c = 0; c < COLS; c++) drawTile(r, c);
}

function drawBoard() {
  for (var r = 0; r < ROWS; r++) drawRow(r);
}

// ---- отрисовка клавиатуры
function drawPicker() {
  for (var i = 0; i < CELLN; i++) {
    var x = cellX(i), y = cellY(i);
    var bg;
    if (i < 32) bg = stateColor(keyState[i]);
    else if (i == 32) bg = C_DEL;
    else bg = C_OK;
    display.drawFillRect(x, y, PCW, PCH, bg);
    if (i == cursor) {
      display.drawRect(x, y, PCW, PCH, C_CURSOR);
      display.drawRect(x + 1, y + 1, PCW - 2, PCH - 2, C_CURSOR);
    }
    drawCentered(cellLabel(i), x + PCW / 2, y + PCH / 2, 1, C_TEXT);
  }
}

function moveCursor(dx, dy) {
  var col = cursor % PCOLS;
  var row = (cursor - col) / PCOLS;
  col += dx; row += dy;
  if (col < 0) col = 0;
  if (col > PCOLS - 1) col = PCOLS - 1;
  if (row < 0) row = 0;
  var maxRow = Math.floor((CELLN - 1) / PCOLS);
  if (row > maxRow) row = maxRow;
  var ni = row * PCOLS + col;
  if (ni > CELLN - 1) ni = CELLN - 1;
  cursor = ni;
  drawPicker();
}

// ---- логика Wordle с учётом повторов букв
function scoreGuess(guess) {
  var res = [1, 1, 1, 1, 1];
  var used = [false, false, false, false, false];
  var i, j;
  for (i = 0; i < COLS; i++) {
    if (guess.charAt(i) == target.charAt(i)) { res[i] = 3; used[i] = true; }
  }
  for (i = 0; i < COLS; i++) {
    if (res[i] == 3) continue;
    for (j = 0; j < COLS; j++) {
      if (!used[j] && target.charAt(j) == guess.charAt(i)) {
        res[i] = 2; used[j] = true; break;
      }
    }
  }
  return res;
}

function updateKeys(guess, res) {
  for (var i = 0; i < COLS; i++) {
    var idx = ALPHA.indexOf(guess.charAt(i));
    if (idx >= 0 && res[i] > keyState[idx]) keyState[idx] = res[i];
  }
}

function overlay(line1, line2) {
  var bx = 20, by = 45, bw = 200, bh = 45;
  display.drawFillRect(bx, by, bw, bh, display.color(20, 20, 40));
  display.drawRect(bx, by, bw, bh, C_CURSOR);
  drawCentered(line1, bx + bw / 2, by + 15, 2, C_TEXT);
  if (line2 != "") drawCentered(line2, bx + bw / 2, by + 34, 1, C_TEXT);
}

function submit() {
  var res = scoreGuess(cur);
  guessWords[nGuess] = cur;
  guessCols[nGuess] = res;
  var wonRow = (res[0] == 3 && res[1] == 3 && res[2] == 3 &&
                res[3] == 3 && res[4] == 3);
  var prev = nGuess;
  nGuess++;
  updateKeys(cur, res);
  cur = "";
  // раскрываем плитки по очереди слева направо
  for (var i = 0; i < COLS; i++) {
    display.drawFillRect(tileX(i), tileY(prev), TW, TH, C_BG);  // флип
    delay(70);
    drawTile(prev, i);
    delay(230);
  }
  drawPicker();
  if (wonRow) {
    overlay("WIN", target + "  (Enter)");
    over = true;
  } else if (nGuess >= ROWS) {
    overlay("LOSE", target + "  (Enter)");
    over = true;
  }
}

function activate() {
  if (cursor < 32) {
    if (cur.length < COLS) { cur += ALPHA.charAt(cursor); drawRow(nGuess); }
  } else if (cursor == 32) {
    if (cur.length > 0) { cur = cur.substring(0, cur.length - 1); drawRow(nGuess); }
  } else {
    if (cur.length == COLS) submit();
  }
}

function newGame() {
  var idx = random(WORDS.length);
  if (idx >= WORDS.length) idx = WORDS.length - 1;
  target = WORDS[idx];
  guessWords = ["", "", "", "", "", ""];
  guessCols  = [null, null, null, null, null, null];
  keyState = [];
  for (var k = 0; k < 32; k++) keyState[k] = 0;
  nGuess = 0; cur = ""; cursor = 0; over = false;
  display.fill(C_BG);
  drawBoard();
  drawPicker();
}

// ---- сброс залипших клавиш меню
delay(300);
keyboard.getEscPress();
keyboard.getAnyPress();
keyboard.getKeysPressed();

newGame();

var wUp = false, wDown = false, wLeft = false, wRight = false;
var wSel = false, wEsc = false;
var running = true;

while (running) {
  var keys = keyboard.getKeysPressed();

  var up = contains(keys, ";");
  var dn = contains(keys, ".");
  var lf = contains(keys, ",");
  var rt = contains(keys, "/");
  if (up && !wUp) moveCursor(0, -1);
  if (dn && !wDown) moveCursor(0, 1);
  if (lf && !wLeft) moveCursor(-1, 0);
  if (rt && !wRight) moveCursor(1, 0);
  wUp = up; wDown = dn; wLeft = lf; wRight = rt;

  var sel = keyboard.getSelPress();
  if (sel && !wSel) {
    if (over) newGame();
    else activate();
  }
  wSel = sel;

  var esc = keyboard.getEscPress();
  if (esc && !wEsc) running = false;
  wEsc = esc;

  delay(30);
}

display.fill(C_BG);
