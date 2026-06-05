let phrase = "looks like my summer vacation is over :(";
let letters = [];
let letterIndex = 0;
let dropInterval = 120;
let lastDrop = 0;
let glitches = [];
let glitchTimer = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("monospace");
  textSize(48);
  textAlign(CENTER, TOP);
  prepareLetters();
}

function prepareLetters() {
  letters = [];
  letterIndex = 0;
  lastDrop = 0;
  let totalWidth = textWidth(phrase);
  let startX = width / 2 - totalWidth / 2;
  let x = startX;
  let targetY = height / 2 - 30;

  for (let i = 0; i < phrase.length; i++) {
    let ch = phrase[i];
    let w = textWidth(ch);
    letters.push({
      ch: ch,
      x: x + w / 2,
      y: -80,
      targetY: targetY,
      vy: 0,
      gravity: 1.2,
      bounceCount: 0,
      maxBounce: 3,
      active: false,
      landed: false,
      rotation: random(-0.3, 0.3),
      glitching: false,
      glitchTimer: 0,
    });
    x += w;
  }
}

// Génère des barres de glitch horizontales aléatoires
function spawnGlitches() {
  glitches = [];
  let count = int(random(4, 10));
  for (let i = 0; i < count; i++) {
    glitches.push({
      y: random(height),
      h: random(2, 14),
      w: random(60, 300),
      x: random(width),
      alpha: random(80, 200),
      life: random(4, 12),
      dx: random(-8, 8),
    });
  }
}

function draw() {
  background(255);

  // Déclenchement des glitchs périodiquement
  glitchTimer++;
  if (glitchTimer > random(30, 90)) {
    spawnGlitches();
    glitchTimer = 0;
  }

  // Dessin des barres de glitch (derrière le texte)
  noStroke();
  for (let i = glitches.length - 1; i >= 0; i--) {
    let g = glitches[i];
    fill(0, g.alpha);
    rect(g.x, g.y, g.w, g.h);

    // Décalage RGB façon chromatic aberration
    fill(0, 0, 0, g.alpha * 0.4);
    rect(g.x + 4, g.y, g.w, g.h);

    g.x += g.dx;
    g.life--;
    if (g.life <= 0) glitches.splice(i, 1);
  }

  // Drop lettres
  if (letterIndex < letters.length && millis() - lastDrop > dropInterval) {
    letters[letterIndex].active = true;
    lastDrop = millis();
    letterIndex++;
  }

  // Glitch aléatoire sur les lettres posées
  for (let l of letters) {
    if (l.landed && random() < 0.004) {
      l.glitching = true;
      l.glitchTimer = int(random(4, 10));
    }
    if (l.glitching) {
      l.glitchTimer--;
      if (l.glitchTimer <= 0) l.glitching = false;
    }
  }

  // Dessin des lettres
  for (let l of letters) {
    if (!l.active) continue;

    if (!l.landed) {
      l.vy += l.gravity;
      l.y += l.vy;
      if (l.y >= l.targetY) {
        l.y = l.targetY;
        l.bounceCount++;
        if (l.bounceCount >= l.maxBounce) {
          l.landed = true;
          l.vy = 0;
        } else {
          l.vy *= -0.45;
        }
      }
    }

    push();

    if (l.glitching) {
      // Décalage glitch : copies décalées en noir semi-transparent
      fill(0, 60);
      text(l.ch, l.x + random(-8, 8), l.y + random(-3, 3));
      fill(0, 80);
      text(l.ch, l.x + random(-6, 6), l.y);
    }

    translate(l.x, l.y);
    if (!l.landed) rotate(l.rotation * (1 - l.bounceCount / l.maxBounce));

    // Ombre légère
    fill(0, 30);
    text(l.ch, 2, 2);

    // Lettre principale
    fill(0);
    text(l.ch, 0, 0);

    pop();
  }

  // Ligne de scan glitch traversant l'écran
  if (random() < 0.08) {
    let sy = random(height);
    stroke(0, 40);
    strokeWeight(1);
    line(0, sy, width, sy);
    noStroke();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  prepareLetters();
}