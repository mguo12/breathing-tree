let aqi = 50;
let targetAQI = 50;
let particles = [];
let generation = 0;
let cityName = "New York";

function setup() {
  createCanvas(1000, 900);
  
  // Title
  let title = createElement('h1', 'THE BREATHING TREE');
  title.position(20, 10);
  title.style('color', '#4CAF50');
  title.style('font-family', 'Arial, sans-serif');
  title.style('margin', '0');
  
  let subtitle = createElement('h3', 'Interactive Air Quality Visualization');
  subtitle.position(20, 50);
  subtitle.style('color', '#fff');
  subtitle.style('font-family', 'Arial, sans-serif');
  subtitle.style('margin', '0');
  
  // Control Panel
  let controlPanel = createDiv('');
  controlPanel.position(20, 100);
  controlPanel.style('background', 'rgba(0,0,0,0.8)');
  controlPanel.style('padding', '20px');
  controlPanel.style('border-radius', '10px');
  controlPanel.style('width', '300px');
  
  let aqiLabel = createP('Air Quality Index (AQI)');
  aqiLabel.parent(controlPanel);
  aqiLabel.style('color', '#fff');
  aqiLabel.style('margin', '0 0 10px 0');
  aqiLabel.style('font-size', '16px');
  
  let aqiSlider = createSlider(0, 300, 50, 1);
  aqiSlider.parent(controlPanel);
  aqiSlider.style('width', '100%');
  aqiSlider.input(() => {
    targetAQI = aqiSlider.value();
  });
  
  let aqiValue = createP('Current AQI: 50');
  aqiValue.parent(controlPanel);
  aqiValue.style('color', '#4CAF50');
  aqiValue.style('font-size', '18px');
  aqiValue.style('font-weight', 'bold');
  aqiValue.id('aqiValue');
  
  let aqiStatus = createP('Status: Good - Safe outdoor activities');
  aqiStatus.parent(controlPanel);
  aqiStatus.style('color', '#fff');
  aqiStatus.style('margin', '5px 0');
  aqiStatus.id('aqiStatus');
  
  let guide = createP('Guide:<br>0-50: Good<br>51-100: Moderate<br>101-150: Unhealthy<br>151-200: Very Unhealthy<br>201+: Hazardous');
  guide.parent(controlPanel);
  guide.style('color', '#aaa');
  guide.style('font-size', '12px');
  guide.style('line-height', '1.6');
  
  // City Selection
  let cityLabel = createP('Select City:');
  cityLabel.parent(controlPanel);
  cityLabel.style('color', '#fff');
  cityLabel.style('margin', '15px 0 5px 0');
  
  let citySelect = createSelect();
  citySelect.parent(controlPanel);
  citySelect.option('New York');
  citySelect.option('Los Angeles');
  citySelect.option('Beijing');
  citySelect.option('London');
  citySelect.option('Tokyo');
  citySelect.option('Mumbai');
  citySelect.changed(() => {
    cityName = citySelect.value();
  });
  citySelect.style('width', '100%');
  citySelect.style('padding', '8px');
  citySelect.style('font-size', '14px');
  
  // Action Buttons
  let btnContainer = createDiv('');
  btnContainer.parent(controlPanel);
  btnContainer.style('margin-top', '20px');
  
  let saveBtn = createButton('Save Image');
  saveBtn.parent(btnContainer);
  saveBtn.mousePressed(saveImage);
  styleButton(saveBtn);
  saveBtn.style('margin-right', '10px');
  
  let resetBtn = createButton('Reset');
  resetBtn.parent(btnContainer);
  resetBtn.mousePressed(() => {
    targetAQI = 30;
    aqiSlider.value(30);
  });
  styleButton(resetBtn);
  
  // Instructions
  let instructions = createP('💡 Tips:<br>• Adjust slider to change air quality<br>• Click tree to interact<br>• Watch the tree respond');
  instructions.parent(controlPanel);
  instructions.style('color', '#FFD700');
  instructions.style('font-size', '12px');
  instructions.style('margin-top', '15px');
  instructions.style('line-height', '1.6');
  instructions.style('background', 'rgba(255,215,0,0.1)');
  instructions.style('padding', '10px');
  instructions.style('border-radius', '5px');
  
  background(20);
}

function draw() {
  aqi = lerp(aqi, targetAQI, 0.03);
  updateUI();
  drawSky();
  
  // Ground
  fill(40, 35, 30);
  noStroke();
  rect(0, height - 150, width, 150);
  
  // Tree
  push();
  translate(width / 2 + 150, height - 150);
  drawTree(0, 0, -90, 10);
  pop();
  
  updateParticles();
  drawStatsPanel();
  drawLegend();
}

function drawSky() {
  let topColor, bottomColor;
  
  if (aqi < 50) {
    topColor = color(25, 50, 100);
    bottomColor = color(100, 150, 200);
  } else if (aqi < 100) {
    topColor = color(60, 60, 80);
    bottomColor = color(120, 120, 140);
  } else if (aqi < 150) {
    topColor = color(80, 70, 60);
    bottomColor = color(140, 130, 110);
  } else {
    topColor = color(100, 80, 70);
    bottomColor = color(160, 140, 120);
  }
  
  for (let y = 0; y < height - 150; y++) {
    let inter = map(y, 0, height - 150, 0, 1);
    let c = lerpColor(topColor, bottomColor, inter);
    stroke(c);
    line(0, y, width, y);
  }
}

function drawTree(x, y, angle, depth) {
  if (depth === 0) return;
  
  let healthFactor = map(aqi, 0, 300, 1, 0.2);
  healthFactor = constrain(healthFactor, 0.2, 1);
  
  let len = depth * 10 * healthFactor;
  let x2 = x + cos(radians(angle)) * len;
  let y2 = y + sin(radians(angle)) * len;
  
  let branchColor;
  if (healthFactor > 0.7) {
    branchColor = color(101, 67, 33);
  } else if (healthFactor > 0.4) {
    branchColor = color(90, 70, 50);
  } else {
    branchColor = color(80, 80, 80);
  }
  
  stroke(branchColor);
  strokeWeight(depth * 1.5 * healthFactor);
  line(x, y, x2, y2);
  
  if (depth <= 4 && healthFactor > 0.3) {
    drawLeaves(x2, y2, healthFactor);
  }
  
  let angleVariation = 20 + (10 * (1 - healthFactor));
  drawTree(x2, y2, angle - angleVariation - random(-5, 5), depth - 1);
  drawTree(x2, y2, angle + angleVariation + random(-5, 5), depth - 1);
}

function drawLeaves(x, y, health) {
  let leafCount = floor(health * 4);
  
  for (let i = 0; i < leafCount; i++) {
    let leafColor;
    if (aqi < 50) {
      leafColor = color(76, 187, 23, 200);
    } else if (aqi < 100) {
      leafColor = color(154, 176, 31, 180);
    } else if (aqi < 150) {
      leafColor = color(176, 140, 31, 160);
    } else {
      leafColor = color(139, 90, 43, 140);
    }
    
    noStroke();
    fill(leafColor);
    
    let offsetX = random(-15, 15);
    let offsetY = random(-15, 15);
    let size = random(6, 12) * health;
    
    ellipse(x + offsetX, y + offsetY, size, size * 1.5);
  }
}

function updateParticles() {
  if (aqi > 100 && frameCount % 20 === 0) {
    for (let i = 0; i < 2; i++) {
      particles.push(new FallingLeaf(
        width / 2 + 150 + random(-150, 150),
        height / 2 - 250 + random(-100, 100)
      ));
    }
  }
  
  if (aqi < 50 && frameCount % 30 === 0 && random(1) < 0.5) {
    particles.push(new Firefly(
      width / 2 + 150 + random(-200, 200),
      height / 2 - 200 + random(-150, 150)
    ));
  }
  
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].show();
    
    if (particles[i].isDead()) {
      particles.splice(i, 1);
    }
  }
  
  if (particles.length > 200) {
    particles.splice(0, particles.length - 200);
  }
}

function updateUI() {
  let aqiValueEl = select('#aqiValue');
  let aqiStatusEl = select('#aqiStatus');
  
  if (aqiValueEl) {
    aqiValueEl.html('Current AQI: ' + floor(aqi));
    
    if (aqi < 50) {
      aqiValueEl.style('color', '#4CAF50');
    } else if (aqi < 100) {
      aqiValueEl.style('color', '#FFD700');
    } else if (aqi < 150) {
      aqiValueEl.style('color', '#FF9800');
    } else {
      aqiValueEl.style('color', '#F44336');
    }
  }
  
  if (aqiStatusEl) {
    let status = '';
    if (aqi < 50) {
      status = 'Status: Good - Safe outdoor activities';
    } else if (aqi < 100) {
      status = 'Status: Moderate - Acceptable quality';
    } else if (aqi < 150) {
      status = 'Status: Unhealthy - Sensitive groups affected';
    } else if (aqi < 200) {
      status = 'Status: Very Unhealthy - Everyone affected';
    } else {
      status = 'Status: Hazardous - Health alert!';
    }
    aqiStatusEl.html(status);
  }
}

function drawStatsPanel() {
  fill(0, 0, 0, 180);
  noStroke();
  rect(width - 320, 20, 300, 180, 10);
  
  fill(255);
  textAlign(LEFT);
  textSize(18);
  text('Tree Health Monitor', width - 310, 45);
  
  textSize(14);
  let healthPercent = floor(map(aqi, 0, 300, 100, 0));
  text('Tree Health: ' + healthPercent + '%', width - 310, 75);
  
  noFill();
  stroke(100);
  strokeWeight(2);
  rect(width - 310, 85, 280, 20, 3);
  
  noStroke();
  let barColor = lerpColor(color(255, 0, 0), color(0, 255, 0), healthPercent / 100);
  fill(barColor);
  rect(width - 310, 85, map(healthPercent, 0, 100, 0, 280), 20, 3);
  
  fill(255);
  textSize(13);
  text('Active Particles: ' + particles.length, width - 310, 125);
  text('City: ' + cityName, width - 310, 145);
  text('Frame Rate: ' + floor(frameRate()) + ' FPS', width - 310, 165);
  
  textSize(11);
  fill(150);
  text('Data: IQAir API (simulated)', width - 310, 190);
}

function drawLegend() {
  fill(0, 0, 0, 180);
  noStroke();
  rect(width - 320, 220, 300, 140, 10);
  
  fill(255);
  textAlign(LEFT);
  textSize(16);
  text('Visual Indicators', width - 310, 245);
  
  textSize(12);
  fill(76, 187, 23);
  ellipse(width - 300, 265, 12, 12);
  fill(255);
  text('Green leaves = Clean air', width - 280, 270);
  
  fill(139, 90, 43);
  ellipse(width - 300, 290, 12, 12);
  fill(255);
  text('Brown leaves = Polluted', width - 280, 295);
  
  fill(255, 255, 150);
  ellipse(width - 300, 315, 8, 8);
  fill(255);
  text('Fireflies = Excellent', width - 280, 320);
  
  fill(200, 150, 100);
  ellipse(width - 300, 340, 10, 10);
  fill(255);
  text('Falling leaves = Poor', width - 280, 345);
}

class FallingLeaf {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = random(-1.5, 1.5);
    this.vy = random(1, 2.5);
    this.size = random(8, 15);
    this.rotation = random(TWO_PI);
    this.rotationSpeed = random(-0.15, 0.15);
    this.alpha = 255;
    this.color = color(139, 90 + random(-20, 20), 43 + random(-20, 20));
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx += random(-0.1, 0.1);
    this.vy += 0.05;
    this.rotation += this.rotationSpeed;
    
    if (this.y > height - 150) {
      this.alpha -= 15;
    }
  }
  
  show() {
    push();
    translate(this.x, this.y);
    rotate(this.rotation);
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.alpha);
    ellipse(0, 0, this.size, this.size * 1.6);
    pop();
  }
  
  isDead() {
    return this.alpha <= 0 || this.y > height;
  }
}

class Firefly {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = random(-0.8, 0.8);
    this.vy = random(-0.8, 0.8);
    this.size = random(4, 7);
    this.brightness = random(200, 255);
    this.life = 255;
    this.glowPhase = random(TWO_PI);
  }
  
  update() {
    this.x += this.vx;
    this.y += this.vy;
    
    this.vx += random(-0.3, 0.3);
    this.vy += random(-0.3, 0.3);
    
    this.vx = constrain(this.vx, -1.5, 1.5);
    this.vy = constrain(this.vy, -1.5, 1.5);
    
    this.life -= 0.8;
    this.glowPhase += 0.15;
  }
  
  show() {
    let glow = sin(this.glowPhase) * 0.5 + 0.5;
    let alpha = this.life * glow;
    
    noStroke();
    fill(255, 255, 150, alpha * 0.3);
    ellipse(this.x, this.y, this.size * 4, this.size * 4);
    
    fill(255, 255, 200, alpha);
    ellipse(this.x, this.y, this.size, this.size);
  }
  
  isDead() {
    return this.life <= 0;
  }
}

function styleButton(btn) {
  btn.style('padding', '8px 16px');
  btn.style('background', '#4CAF50');
  btn.style('color', 'white');
  btn.style('border', 'none');
  btn.style('border-radius', '5px');
  btn.style('cursor', 'pointer');
  btn.style('font-size', '13px');
  btn.style('font-weight', 'bold');
}

function saveImage() {
  saveCanvas('breathing_tree_' + cityName + '_AQI' + floor(aqi), 'png');
}

function mousePressed() {
  if (mouseX > width / 2 && mouseY < height - 150) {
    for (let i = 0; i < 8; i++) {
      if (aqi < 100) {
        particles.push(new Firefly(mouseX + random(-30, 30), mouseY + random(-30, 30)));
      } else {
        particles.push(new FallingLeaf(mouseX + random(-40, 40), mouseY + random(-20, 20)));
      }
    }
  }
}

function keyPressed() {
  if (key === 's' || key === 'S') {
    saveImage();
  }
}