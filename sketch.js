let bgImg;
let myFont;

let wordShapePts = [];     
let bursts = [];           
let dispersed = {}; 

let music;
let playing = false;

function preload() {
  bgImg = loadImage("bg4.jpg");
  myFont = loadFont("GreatVibes.ttf");
  music = loadSound("btg.mp3");
}

function setup() {
  createCanvas(500, 500);
  textFont(myFont);
  textAlign(LEFT, CENTER);

  const fontSize = 54;
  textSize(fontSize);

  wordShapePts = myFont.textToPoints("Delulu", 0, 0, fontSize, {
    sampleFactor: 0.16,   
    simplifyThreshold: 0
  });
}

function draw() {
  image(bgImg, 0, 0, width, height);

  drawDeluluPattern();
  updateBursts(); 
}

function drawDeluluPattern() {
  const fontSize = 54;
  const lineGap  = 60;
  const wordGap  = 220;
  const speed    = 0.5;
  
  const patternOffsetY = -20;  
  const patternOffsetX = 0; 

  textSize(fontSize);
  textAlign(LEFT, CENTER);

  let rowIndex = 0;

  for (let y = 60; y < height + 60; y += lineGap) {

    let flicker = map(
      sin(frameCount * 0.12 + y * 0.05),
      -1, 1,
      0.4, 1.0
    );

    let direction = (rowIndex % 2 === 0) ? 1 : -1;
    let moveOffset = (frameCount * speed * direction) % wordGap;

    let j = 0;

    for (let x = -wordGap; x < width + wordGap; x += wordGap) {
      const wx = x + moveOffset;
      const wy = y;
      const id = rowIndex + "_" + j;

      const hitW = 150;
      const hitH = 50;
      const hovering =
        mouseX > wx && mouseX < wx + hitW &&
        mouseY > wy - hitH/2 && mouseY < wy + hitH/2;


      const now = frameCount;
      const isDispersed = dispersed[id] && dispersed[id] > now;

      if (hovering && !isDispersed) {
        triggerDisperse(wx, wy, flicker);
        dispersed[id] = now + 35; 
      }

      
      if (!isDispersed) {
        push();
        drawingContext.shadowColor = `rgba(170, 220, 255, ${0.9 * flicker})`;
        drawingContext.shadowBlur  = 30 * flicker;

        fill(200, 235, 255, 170 + 60 * flicker);
        text("Delulu", wx, wy);
        pop();
      }

      j++;
    }

    rowIndex++;
  }
}

function triggerDisperse(wx, wy, flicker) {
  const step = 2; 
  for (let i = 0; i < wordShapePts.length; i += step) {
    const p = wordShapePts[i];
    const yOffset = 0;

    bursts.push({
      x: wx + p.x,
      y: wy + p.y + yOffset,

      vx: random(-1.8, 1.8),
      vy: random(-2.2, 0.6),

      r: random(1.2, 3.0),
      life: 220 + 80 * flicker,

      n: random(1000)
    });
  }
}

function updateBursts() {
  noStroke();

  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];

    const driftX = map(noise(b.n + frameCount * 0.02), 0, 1, -0.6, 0.6);
    const driftY = map(noise(b.n + 99 + frameCount * 0.02), 0, 1, -0.4, 0.4);

    b.x += b.vx + driftX;
    b.y += b.vy + driftY;

    b.vx *= 0.92;
    b.vy *= 0.92;

    b.life -= 7;

    const a = constrain(b.life, 0, 255);

    push();
    drawingContext.shadowColor = `rgba(255, 255, 255, ${a / 255})`;
    drawingContext.shadowBlur = 18;
    fill(230, 245, 255, a);
    circle(b.x, b.y, b.r * 2);
    pop();

    if (b.life <= 0) bursts.splice(i, 1);
  }
}

function keyPressed() {
  if (key === ' ') {

    if (playing) {
      music.pause(); 
      playing = false;
    } else {
      music.loop();
      playing = true;
    }

  }
}