"use strict";

const canvas = document.getElementById("game-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Required canvas element "#game-canvas" was not found.');
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("A 2D canvas context could not be created.");
}

const sceneWidth = 960;
const sceneHeight = 540;

function drawBackground() {
  const sky = context.createLinearGradient(0, 0, 0, sceneHeight);
  sky.addColorStop(0, "#14251f");
  sky.addColorStop(0.5, "#607e6d");
  sky.addColorStop(1, "#26382c");
  context.fillStyle = sky;
  context.fillRect(0, 0, sceneWidth, sceneHeight);

  const greenhouseGlow = context.createRadialGradient(490, 260, 20, 490, 260, 500);
  greenhouseGlow.addColorStop(0, "rgba(218, 237, 177, 0.3)");
  greenhouseGlow.addColorStop(1, "rgba(218, 237, 177, 0)");
  context.fillStyle = greenhouseGlow;
  context.fillRect(0, 0, sceneWidth, sceneHeight);

  context.fillStyle = "rgba(20, 39, 31, 0.35)";
  context.beginPath();
  context.moveTo(0, 370);
  context.quadraticCurveTo(170, 320, 340, 370);
  context.quadraticCurveTo(560, 315, 730, 365);
  context.quadraticCurveTo(850, 335, 960, 360);
  context.lineTo(960, 445);
  context.lineTo(0, 445);
  context.closePath();
  context.fill();
}

function drawLightShaft(x, width, opacity) {
  const light = context.createLinearGradient(x, 100, x + width, 420);
  light.addColorStop(0, `rgba(226, 242, 188, ${opacity})`);
  light.addColorStop(1, "rgba(226, 242, 188, 0)");
  context.fillStyle = light;
  context.beginPath();
  context.moveTo(x, 65);
  context.lineTo(x + 24, 65);
  context.lineTo(x + width, 420);
  context.lineTo(x - width * 0.45, 420);
  context.closePath();
  context.fill();
}

function drawGlasshouse() {
  drawLightShaft(145, 118, 0.15);
  drawLightShaft(650, 155, 0.12);

  context.beginPath();
  context.moveTo(0, 220);
  context.quadraticCurveTo(480, -150, 960, 220);
  context.lineTo(960, 425);
  context.lineTo(0, 425);
  context.closePath();
  context.fillStyle = "rgba(170, 207, 190, 0.07)";
  context.fill();

  context.lineWidth = 3;
  context.strokeStyle = "rgba(202, 221, 193, 0.52)";
  context.beginPath();
  context.moveTo(0, 220);
  context.quadraticCurveTo(480, -150, 960, 220);
  context.stroke();

  context.lineWidth = 1.5;
  context.strokeStyle = "rgba(202, 221, 193, 0.34)";
  context.beginPath();
  context.moveTo(0, 250);
  context.quadraticCurveTo(480, -100, 960, 250);
  context.stroke();

  for (let x = 70; x < sceneWidth; x += 110) {
    const distance = (x - 480) / 480;
    const roofY = 220 - 370 * (1 - distance * distance);
    context.beginPath();
    context.moveTo(x, roofY);
    context.lineTo(x, 425);
    context.strokeStyle = "rgba(190, 215, 193, 0.28)";
    context.lineWidth = 2;
    context.stroke();

    context.beginPath();
    context.moveTo(x + 5, roofY + 28);
    context.lineTo(x + 5, 365);
    context.strokeStyle = "rgba(229, 239, 209, 0.08)";
    context.lineWidth = 1;
    context.stroke();
  }

  context.strokeStyle = "rgba(213, 230, 202, 0.2)";
  context.lineWidth = 1;
  for (let y = 210; y <= 370; y += 55) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(sceneWidth, y);
    context.stroke();
  }
}

function drawLeaf(x, y, angle, length, width, color) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(0, 0);
  context.quadraticCurveTo(length * 0.48, -width, length, 0);
  context.quadraticCurveTo(length * 0.48, width, 0, 0);
  context.fill();
  context.strokeStyle = "rgba(226, 237, 192, 0.36)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(2, 0);
  context.lineTo(length * 0.86, 0);
  context.stroke();
  context.restore();
}

function drawPlanter(x, y, scale) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);

  context.fillStyle = "#765942";
  context.beginPath();
  context.moveTo(-26, 0);
  context.lineTo(26, 0);
  context.lineTo(19, 30);
  context.quadraticCurveTo(0, 36, -19, 30);
  context.closePath();
  context.fill();
  context.fillStyle = "#a17b55";
  context.fillRect(-29, -5, 58, 8);
  context.fillStyle = "#302b20";
  context.beginPath();
  context.ellipse(0, -2, 24, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.restore();
}

function drawBloom(x, y, size) {
  context.save();
  context.translate(x, y);
  context.fillStyle = "#e7c987";
  for (let petal = 0; petal < 5; petal += 1) {
    context.beginPath();
    context.ellipse(0, -size, size * 0.48, size * 0.85, 0, 0, Math.PI * 2);
    context.fill();
    context.rotate((Math.PI * 2) / 5);
  }
  context.fillStyle = "#855a3f";
  context.beginPath();
  context.arc(0, 0, size * 0.42, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPlant(x, baseY, scale, leafColor, variant) {
  context.save();
  context.translate(x, baseY);
  context.scale(scale, scale);

  const stems = variant === "wide" ? [-18, 0, 18] : [-12, 12];
  stems.forEach((offset, stemIndex) => {
    const height = 100 + ((stemIndex * 17 + x) % 40);
    context.beginPath();
    context.moveTo(offset * 0.35, -4);
    context.quadraticCurveTo(offset - 12, -height * 0.55, offset * 0.5, -height);
    context.strokeStyle = "#6f9a62";
    context.lineWidth = 3;
    context.stroke();

    for (let leafIndex = 0; leafIndex < 4; leafIndex += 1) {
      const side = (leafIndex + stemIndex) % 2 === 0 ? -1 : 1;
      const leafY = -height * (0.25 + leafIndex * 0.15);
      const leafX = offset * (1 - leafIndex * 0.1);
      drawLeaf(leafX, leafY, side * (0.25 + leafIndex * 0.12), 42, 14, leafColor);
    }

    drawLeaf(offset * 0.5, -height, -Math.PI / 2, 27, 9, "#a9c77d");
    if (stemIndex === 0 || variant === "wide") {
      drawBloom(offset * 0.5, -height - 8, 5);
    }
  });

  context.restore();
  drawPlanter(x, baseY, scale);
}

function drawPlatforms() {
  const platforms = [
    { x: 0, width: 218, top: 429 },
    { x: 276, width: 202, top: 416 },
    { x: 536, width: 202, top: 433 },
    { x: 796, width: 164, top: 420 }
  ];

  platforms.forEach((platform) => {
    context.fillStyle = "#26372b";
    context.fillRect(platform.x, platform.top, platform.width, sceneHeight - platform.top);
    context.fillStyle = "#82956a";
    context.fillRect(platform.x, platform.top, platform.width, 7);
    context.fillStyle = "#4c6347";
    context.fillRect(platform.x, platform.top + 7, platform.width, 5);
    context.fillStyle = "rgba(17, 28, 22, 0.68)";
    context.fillRect(platform.x, platform.top + 12, platform.width, sceneHeight - platform.top - 12);

    context.strokeStyle = "rgba(199, 222, 159, 0.25)";
    context.lineWidth = 1;
    for (let detailX = platform.x + 18; detailX < platform.x + platform.width - 8; detailX += 46) {
      context.beginPath();
      context.moveTo(detailX, platform.top + 19);
      context.lineTo(detailX - 8, platform.top + 35);
      context.stroke();
    }
  });

  [218, 478, 738].forEach((edge) => {
    const chasmGlow = context.createLinearGradient(0, 420, 0, sceneHeight);
    chasmGlow.addColorStop(0, "rgba(184, 217, 115, 0.35)");
    chasmGlow.addColorStop(0.45, "rgba(104, 173, 135, 0.12)");
    chasmGlow.addColorStop(1, "rgba(104, 173, 135, 0)");
    context.fillStyle = chasmGlow;
    context.fillRect(edge + 8, 420, 42, 120);
    context.fillStyle = "rgba(15, 25, 21, 0.72)";
    context.fillRect(edge + 20, 420, 18, 120);
  });
}

function drawEnvironmentalDetails() {
  context.fillStyle = "rgba(225, 238, 190, 0.55)";
  [
    [105, 285, 2],
    [246, 334, 1.5],
    [432, 260, 2],
    [574, 315, 1.5],
    [714, 245, 2],
    [884, 300, 1.5]
  ].forEach(([x, y, radius]) => {
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  });

  context.strokeStyle = "rgba(198, 219, 180, 0.28)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(65, 395);
  context.quadraticCurveTo(220, 378, 350, 396);
  context.moveTo(610, 398);
  context.quadraticCurveTo(760, 380, 920, 394);
  context.stroke();
}

function renderScene() {
  context.clearRect(0, 0, sceneWidth, sceneHeight);
  drawBackground();
  drawGlasshouse();
  drawPlatforms();
  drawPlant(115, 429, 1.3, "#668f5b", "wide");
  drawPlant(348, 416, 1.05, "#7ca768", "slim");
  drawPlant(645, 433, 1.2, "#719b61", "wide");
  drawPlant(862, 420, 1.15, "#829f62", "slim");
  drawEnvironmentalDetails();
}

function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio || 1;
  const pixelWidth = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
  const pixelHeight = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  context.setTransform(
    canvas.width / sceneWidth,
    0,
    0,
    canvas.height / sceneHeight,
    0,
    0
  );
  renderScene();
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
