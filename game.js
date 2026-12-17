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
const positionOutput = document.getElementById("player-position");
const selectedNodeOutput = document.getElementById("selected-node");
const railCountOutput = document.getElementById("rail-count");
const interactionOutput = document.getElementById("interaction-status");
const alignmentOutput = document.getElementById("alignment-status");
const levelProgressOutput = document.getElementById("level-progress");
const tutorialOutput = document.getElementById("tutorial-instruction");
const currentLevelOutput = document.getElementById("current-level");
const scoreOutput = document.getElementById("score");
const levelTimerOutput = document.getElementById("level-timer");
const railProgress = document.getElementById("rail-progress");
const contaminationRow = document.getElementById("contamination-row");
const contaminationOutput = document.getElementById("contamination-status");
const railContaminationRow = document.getElementById("rail-contamination-row");
const railContaminationCountOutput = document.getElementById("rail-contamination-count");
const contaminationMeter = document.getElementById("contamination-meter");
const confirmAlignmentButton = document.getElementById("confirm-alignment");
const cancelAlignmentButton = document.getElementById("cancel-alignment");
const completionOverlay = document.getElementById("level-complete");
const pauseOverlay = document.getElementById("game-paused");
const restartLevelButton = document.getElementById("restart-level");
const restartCurrentLevelButton = document.getElementById("restart-current-level");
const pauseResumeButton = document.getElementById("pause-resume");
const soundToggleButton = document.getElementById("sound-toggle");
const continueLevelButton = document.getElementById("continue-level");
const returnPreviousLevelButton = document.getElementById("return-previous-level");
const levelOneButton = document.getElementById("level-one-button");
const levelTwoButton = document.getElementById("level-two-button");
const levelThreeButton = document.getElementById("level-three-button");
const levelFourButton = document.getElementById("level-four-button");
const levelFiveButton = document.getElementById("level-five-button");
const completionKicker = document.getElementById("completion-kicker");
const completionTitle = document.getElementById("completion-title");
const completionCopy = document.getElementById("completion-copy");

if (
  !(positionOutput instanceof HTMLOutputElement) ||
  !(selectedNodeOutput instanceof HTMLOutputElement) ||
  !(railCountOutput instanceof HTMLOutputElement) ||
  !(interactionOutput instanceof HTMLOutputElement) ||
  !(alignmentOutput instanceof HTMLOutputElement) ||
  !(levelProgressOutput instanceof HTMLOutputElement) ||
  !(tutorialOutput instanceof HTMLOutputElement) ||
  !(currentLevelOutput instanceof HTMLOutputElement) ||
  !(scoreOutput instanceof HTMLOutputElement) ||
  !(levelTimerOutput instanceof HTMLOutputElement) ||
  !(railProgress instanceof HTMLProgressElement) ||
  !(contaminationRow instanceof HTMLElement) ||
  !(contaminationOutput instanceof HTMLOutputElement) ||
  !(railContaminationRow instanceof HTMLElement) ||
  !(railContaminationCountOutput instanceof HTMLOutputElement) ||
  !(contaminationMeter instanceof HTMLElement) ||
  !(confirmAlignmentButton instanceof HTMLButtonElement) ||
  !(cancelAlignmentButton instanceof HTMLButtonElement) ||
  !(completionOverlay instanceof HTMLElement) ||
  !(pauseOverlay instanceof HTMLElement) ||
  !(restartLevelButton instanceof HTMLButtonElement) ||
  !(restartCurrentLevelButton instanceof HTMLButtonElement) ||
  !(pauseResumeButton instanceof HTMLButtonElement) ||
  !(soundToggleButton instanceof HTMLButtonElement) ||
  !(continueLevelButton instanceof HTMLButtonElement) ||
  !(returnPreviousLevelButton instanceof HTMLButtonElement) ||
  !(levelOneButton instanceof HTMLButtonElement) ||
  !(levelTwoButton instanceof HTMLButtonElement) ||
  !(levelThreeButton instanceof HTMLButtonElement) ||
  !(levelFourButton instanceof HTMLButtonElement) ||
  !(levelFiveButton instanceof HTMLButtonElement) ||
  !(completionKicker instanceof HTMLElement) ||
  !(completionTitle instanceof HTMLElement) ||
  !(completionCopy instanceof HTMLElement)
) {
  throw new Error("Required game HUD output elements were not found.");
}

const player = {
  x: 425,
  y: 416,
  facing: 1,
  moving: false,
  walkPhase: 0
};
const movementKeys = new Set();
const movementSpeed = 190;
const playerBounds = { left: 28, right: 932, top: 76, bottom: 430 };
const theodolite = { x: 718, y: 370, selected: false };
const aimPoint = { x: 850, y: 220 };
const laserAlignment = { active: false, angle: 0, aligned: false };
const completedRails = [];
const selectedNodeIds = [];
let hoveredNodeId = null;
const levelOneNodes = [
  { id: "N-01", charge: "positive", x: 190, y: 180, radius: 15 },
  { id: "N-02", charge: "negative", x: 390, y: 265, radius: 15 },
  { id: "N-03", charge: "positive", x: 570, y: 155, radius: 15 },
  { id: "N-04", charge: "negative", x: 785, y: 225, radius: 15 },
  { id: "N-05", charge: "positive", x: 870, y: 330, radius: 15 }
];
const levelTwoNodes = [
  { id: "L2-01", charge: "positive", x: 140, y: 150, radius: 15 },
  { id: "L2-02", charge: "negative", x: 295, y: 270, radius: 15 },
  { id: "L2-03", charge: "positive", x: 420, y: 140, radius: 15 },
  { id: "L2-04", charge: "negative", x: 575, y: 280, radius: 15 },
  { id: "L2-05", charge: "positive", x: 735, y: 150, radius: 15 },
  { id: "L2-06", charge: "negative", x: 850, y: 300, radius: 15 }
];
const levelThreeNodes = [
  { id: "L3-01", charge: "positive", x: 110, y: 120, radius: 15 },
  { id: "L3-02", charge: "negative", x: 340, y: 280, radius: 15 },
  { id: "L3-03", charge: "positive", x: 370, y: 105, radius: 15 },
  { id: "L3-04", charge: "negative", x: 595, y: 280, radius: 15 },
  { id: "L3-05", charge: "positive", x: 610, y: 120, radius: 15 },
  { id: "L3-06", charge: "negative", x: 835, y: 280, radius: 15 },
  { id: "L3-07", charge: "positive", x: 850, y: 115, radius: 15 },
  { id: "L3-08", charge: "negative", x: 120, y: 330, radius: 15 }
];
const levelFourNodes = [
  { id: "L4-01", charge: "positive", x: 100, y: 110, radius: 15 },
  { id: "L4-02", charge: "negative", x: 285, y: 265, radius: 15 },
  { id: "L4-03", charge: "positive", x: 310, y: 100, radius: 15 },
  { id: "L4-04", charge: "negative", x: 475, y: 295, radius: 15 },
  { id: "L4-05", charge: "positive", x: 500, y: 115, radius: 15 },
  { id: "L4-06", charge: "negative", x: 675, y: 300, radius: 15 },
  { id: "L4-07", charge: "positive", x: 700, y: 115, radius: 15 },
  { id: "L4-08", charge: "negative", x: 865, y: 280, radius: 15 },
  { id: "L4-09", charge: "positive", x: 875, y: 100, radius: 15 },
  { id: "L4-10", charge: "negative", x: 105, y: 350, radius: 15 }
];
const levelFiveNodes = [
  { id: "L5-01", charge: "positive", x: 90, y: 110, radius: 15 },
  { id: "L5-02", charge: "negative", x: 245, y: 255, radius: 15 },
  { id: "L5-03", charge: "positive", x: 285, y: 105, radius: 15 },
  { id: "L5-04", charge: "negative", x: 445, y: 295, radius: 15 },
  { id: "L5-05", charge: "positive", x: 475, y: 110, radius: 15 },
  { id: "L5-06", charge: "negative", x: 625, y: 285, radius: 15 },
  { id: "L5-07", charge: "positive", x: 650, y: 105, radius: 15 },
  { id: "L5-08", charge: "negative", x: 805, y: 255, radius: 15 },
  { id: "L5-09", charge: "positive", x: 850, y: 105, radius: 15 },
  { id: "L5-10", charge: "negative", x: 930, y: 295, radius: 15 },
  { id: "L5-11", charge: "positive", x: 115, y: 355, radius: 15 },
  { id: "L5-12", charge: "negative", x: 420, y: 370, radius: 15 }
];
const levelTwoSporeSources = [
  { x: 480, amplitudeX: 420, y: 200, amplitudeY: 62, speed: 0.00072, phase: 0.2, radius: 9 },
  { x: 480, amplitudeX: 390, y: 320, amplitudeY: 58, speed: 0.00053, phase: 2.4, radius: 8 },
  { x: 480, amplitudeX: 330, y: 115, amplitudeY: 35, speed: 0.00081, phase: 4.1, radius: 7 }
];
const levelThreeSporeSources = [
  { x: 480, amplitudeX: 425, y: 135, amplitudeY: 42, speed: 0.00039, phase: 0.2, radius: 8 },
  { x: 480, amplitudeX: 410, y: 210, amplitudeY: 48, speed: 0.00053, phase: 1.8, radius: 8 },
  { x: 480, amplitudeX: 420, y: 292, amplitudeY: 45, speed: 0.00047, phase: 3.4, radius: 9 },
  { x: 480, amplitudeX: 390, y: 370, amplitudeY: 34, speed: 0.00062, phase: 4.7, radius: 7 },
  { x: 480, amplitudeX: 360, y: 242, amplitudeY: 92, speed: 0.00034, phase: 5.8, radius: 8 }
];
const levelFourSporeSources = [
  { x: 160, amplitudeX: 145, y: 125, amplitudeY: 36, speed: 0.00165, phase: 0.3, radius: 8, zone: "Canopy", glowColor: "rgba(255, 183, 116, 0.58)", coreColor: "rgba(255, 226, 178, 0.9)", moteColor: "rgba(255, 194, 139, 0.25)" },
  { x: 160, amplitudeX: 145, y: 215, amplitudeY: 38, speed: 0.0018, phase: 1.7, radius: 7, zone: "Canopy", glowColor: "rgba(255, 183, 116, 0.58)", coreColor: "rgba(255, 226, 178, 0.9)", moteColor: "rgba(255, 194, 139, 0.25)" },
  { x: 480, amplitudeX: 180, y: 145, amplitudeY: 42, speed: 0.00155, phase: 2.3, radius: 8, zone: "Atrium", glowColor: "rgba(122, 224, 222, 0.56)", coreColor: "rgba(203, 255, 235, 0.9)", moteColor: "rgba(153, 241, 218, 0.25)" },
  { x: 480, amplitudeX: 185, y: 250, amplitudeY: 55, speed: 0.00175, phase: 3.2, radius: 9, zone: "Atrium", glowColor: "rgba(122, 224, 222, 0.56)", coreColor: "rgba(203, 255, 235, 0.9)", moteColor: "rgba(153, 241, 218, 0.25)" },
  { x: 480, amplitudeX: 175, y: 360, amplitudeY: 34, speed: 0.00165, phase: 4.4, radius: 7, zone: "Atrium", glowColor: "rgba(122, 224, 222, 0.56)", coreColor: "rgba(203, 255, 235, 0.9)", moteColor: "rgba(153, 241, 218, 0.25)" },
  { x: 800, amplitudeX: 145, y: 205, amplitudeY: 45, speed: 0.0017, phase: 5.1, radius: 8, zone: "Rootwalk", glowColor: "rgba(197, 211, 109, 0.58)", coreColor: "rgba(241, 244, 173, 0.9)", moteColor: "rgba(209, 229, 126, 0.25)" },
  { x: 800, amplitudeX: 145, y: 325, amplitudeY: 42, speed: 0.00185, phase: 6.1, radius: 8, zone: "Rootwalk", glowColor: "rgba(197, 211, 109, 0.58)", coreColor: "rgba(241, 244, 173, 0.9)", moteColor: "rgba(209, 229, 126, 0.25)" }
];
const levelFiveSporeSources = [
  { x: 120, amplitudeX: 96, y: 125, amplitudeY: 46, speed: 0.00205, phase: 0.4, radius: 9, zone: "Canopy", glowColor: "rgba(255, 171, 120, 0.58)", coreColor: "rgba(255, 226, 190, 0.9)", moteColor: "rgba(255, 197, 153, 0.25)" },
  { x: 120, amplitudeX: 92, y: 310, amplitudeY: 38, speed: 0.0023, phase: 2.2, radius: 8, zone: "Canopy", glowColor: "rgba(255, 171, 120, 0.58)", coreColor: "rgba(255, 226, 190, 0.9)", moteColor: "rgba(255, 197, 153, 0.25)" },
  { x: 360, amplitudeX: 95, y: 150, amplitudeY: 42, speed: 0.0022, phase: 1.5, radius: 8, zone: "Glassworks", glowColor: "rgba(121, 218, 228, 0.58)", coreColor: "rgba(204, 247, 255, 0.9)", moteColor: "rgba(146, 230, 238, 0.25)" },
  { x: 360, amplitudeX: 92, y: 330, amplitudeY: 40, speed: 0.0024, phase: 3.3, radius: 9, zone: "Glassworks", glowColor: "rgba(121, 218, 228, 0.58)", coreColor: "rgba(204, 247, 255, 0.9)", moteColor: "rgba(146, 230, 238, 0.25)" },
  { x: 600, amplitudeX: 96, y: 125, amplitudeY: 48, speed: 0.0021, phase: 4.1, radius: 8, zone: "Fern Vault", glowColor: "rgba(146, 222, 132, 0.58)", coreColor: "rgba(215, 255, 185, 0.9)", moteColor: "rgba(174, 237, 141, 0.25)" },
  { x: 600, amplitudeX: 90, y: 315, amplitudeY: 46, speed: 0.00245, phase: 5.4, radius: 9, zone: "Fern Vault", glowColor: "rgba(146, 222, 132, 0.58)", coreColor: "rgba(215, 255, 185, 0.9)", moteColor: "rgba(174, 237, 141, 0.25)" },
  { x: 840, amplitudeX: 94, y: 150, amplitudeY: 42, speed: 0.00235, phase: 2.8, radius: 8, zone: "Pollen Hall", glowColor: "rgba(226, 201, 111, 0.6)", coreColor: "rgba(255, 239, 177, 0.9)", moteColor: "rgba(238, 213, 132, 0.25)" },
  { x: 840, amplitudeX: 92, y: 325, amplitudeY: 40, speed: 0.0025, phase: 0.8, radius: 9, zone: "Pollen Hall", glowColor: "rgba(226, 201, 111, 0.6)", coreColor: "rgba(255, 239, 177, 0.9)", moteColor: "rgba(238, 213, 132, 0.25)" }
];
const levelFivePlatforms = [
  { x: 0, width: 155, top: 429 },
  { x: 205, width: 170, top: 416 },
  { x: 420, width: 145, top: 430 },
  { x: 620, width: 150, top: 412 },
  { x: 830, width: 130, top: 420 }
];
const levelFiveChasms = [
  { x: 155, top: 180, width: 50, bridgeY: 295 },
  { x: 375, top: 165, width: 45, bridgeY: 270 },
  { x: 565, top: 190, width: 55, bridgeY: 310 },
  { x: 770, top: 170, width: 60, bridgeY: 280 }
];
const levels = {
  1: { nodes: levelOneNodes, requiredRails: 2, alignmentToleranceDegrees: 3, sporeSources: [] },
  2: {
    nodes: levelTwoNodes,
    requiredRails: 3,
    alignmentToleranceDegrees: 3,
    sporeSources: levelTwoSporeSources
  },
  3: {
    nodes: levelThreeNodes,
    requiredRails: 4,
    alignmentToleranceDegrees: 1.5,
    sporeSources: levelThreeSporeSources
  },
  4: {
    nodes: levelFourNodes,
    requiredRails: 5,
    alignmentToleranceDegrees: 1,
    sporeSources: levelFourSporeSources
  },
  5: {
    nodes: levelFiveNodes,
    requiredRails: 6,
    alignmentToleranceDegrees: 0.75,
    sporeSources: levelFiveSporeSources,
    platforms: levelFivePlatforms,
    chasms: levelFiveChasms
  }
};
const unlockStorageKey = "herbarium-theodolite-unlocked-level";
const storedUnlockedLevel = Number(localStorage.getItem(unlockStorageKey));
const initialUnlockedLevel =
  Number.isInteger(storedUnlockedLevel) && storedUnlockedLevel >= 1 && storedUnlockedLevel <= 5
    ? storedUnlockedLevel
    : 1;
const railCollisionMargin = 8;
const railRecoveryDelay = 900;
let nodes = levelOneNodes;
let currentLevel = 1;
let unlockedLevel = initialUnlockedLevel;
let sporePositions = [];
let sporeInterfering = false;
const chargeStyles = {
  positive: {
    label: "POSITIVE",
    symbol: "+",
    color: "#ffd184",
    darkColor: "#a85d43",
    glow: "rgba(255, 171, 90, 0.48)"
  },
  negative: {
    label: "NEGATIVE",
    symbol: "-",
    color: "#9cecf1",
    darkColor: "#377a92",
    glow: "rgba(89, 205, 239, 0.48)"
  }
};
let interactionMessage = "Click the instrument to select it.";
let alignmentMessage = "Select two nodes, then click the theodolite.";
let displayedPosition = "";
let displayedNodeSelection = "";
let displayedRailCount = "";
let displayedInteraction = "";
let displayedAlignment = "";
let displayedLevelProgress = "";
let displayedTutorial = "";
let displayedCurrentLevel = "";
let displayedScore = "";
let displayedLevelTime = "";
let displayedContamination = "";
let displayedRailContaminationCount = "";
let levelComplete = false;
let gameClock = 0;
let gamePaused = false;
let levelStartedAt = gameClock;
let levelElapsedMs = 0;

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
  const platforms = levels[currentLevel].platforms || [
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

  const chasms = levels[currentLevel].chasms || [
    { x: 218, width: 58 },
    { x: 478, width: 58 },
    { x: 738, width: 58 }
  ];
  chasms.forEach((chasm) => {
    const chasmGlow = context.createLinearGradient(0, 420, 0, sceneHeight);
    chasmGlow.addColorStop(0, "rgba(184, 217, 115, 0.35)");
    chasmGlow.addColorStop(0.45, "rgba(104, 173, 135, 0.12)");
    chasmGlow.addColorStop(1, "rgba(104, 173, 135, 0)");
    context.fillStyle = chasmGlow;
    context.fillRect(chasm.x + 8, 420, chasm.width - 16, 120);
    context.fillStyle = "rgba(15, 25, 21, 0.72)";
    context.fillRect(chasm.x + chasm.width / 2 - 9, 420, 18, 120);
  });
}

function drawSuspendedChasms(time, chasms = [
    { x: 224, top: 178, width: 52, bridgeY: 294 },
    { x: 448, top: 166, width: 56, bridgeY: 276 },
    { x: 684, top: 182, width: 54, bridgeY: 302 }
  ]) {

  chasms.forEach((chasm, index) => {
    const depth = context.createLinearGradient(0, chasm.top, 0, 435);
    depth.addColorStop(0, "rgba(12, 24, 19, 0.94)");
    depth.addColorStop(0.65, "rgba(18, 38, 29, 0.82)");
    depth.addColorStop(1, "rgba(107, 157, 105, 0.22)");
    context.fillStyle = depth;
    context.beginPath();
    context.moveTo(chasm.x + 7, chasm.top);
    context.lineTo(chasm.x + chasm.width - 6, chasm.top);
    context.lineTo(chasm.x + chasm.width, 435);
    context.lineTo(chasm.x, 435);
    context.closePath();
    context.fill();

    context.strokeStyle = "rgba(177, 221, 143, 0.7)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(chasm.x + 7, chasm.top);
    context.lineTo(chasm.x, 435);
    context.moveTo(chasm.x + chasm.width - 6, chasm.top);
    context.lineTo(chasm.x + chasm.width, 435);
    context.stroke();

    const bridgeY = chasm.bridgeY;
    context.strokeStyle = "rgba(214, 225, 160, 0.64)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(chasm.x + 7, chasm.top - 22);
    context.lineTo(chasm.x + 7, bridgeY);
    context.moveTo(chasm.x + chasm.width - 6, chasm.top - 22);
    context.lineTo(chasm.x + chasm.width - 6, bridgeY);
    context.stroke();
    context.fillStyle = "#798b62";
    context.fillRect(chasm.x - 12, bridgeY, chasm.width + 24, 7);
    context.fillStyle = "#c1d58d";
    context.fillRect(chasm.x - 12, bridgeY, chasm.width + 24, 2);

    const moteY = chasm.top + ((time / 24 + index * 73) % (435 - chasm.top));
    context.fillStyle = "rgba(214, 239, 151, 0.5)";
    context.beginPath();
    context.arc(chasm.x + chasm.width / 2, moteY, 2, 0, Math.PI * 2);
    context.fill();
  });
}

function drawLevelFourZones(time) {
  const zones = [
    { x: 160, color: "rgba(255, 164, 96, 0.14)", label: "CANOPY ZONE" },
    { x: 480, color: "rgba(105, 220, 218, 0.12)", label: "MIST ATRIUM" },
    { x: 800, color: "rgba(196, 209, 99, 0.14)", label: "ROOTWALK ZONE" }
  ];

  context.save();
  zones.forEach((zone, index) => {
    const pulse = 0.88 + Math.sin(time / 650 + index) * 0.12;
    const haze = context.createRadialGradient(zone.x, 250, 12, zone.x, 250, 220);
    haze.addColorStop(0, zone.color);
    haze.addColorStop(1, "rgba(18, 30, 24, 0)");
    context.save();
    context.globalAlpha = pulse;
    context.fillStyle = haze;
    context.fillRect(zone.x - 220, 40, 440, 430);
    context.restore();

    context.fillStyle = "rgba(222, 237, 199, 0.55)";
    context.font = "600 9px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillText(zone.label, zone.x, 514);
  });
  context.restore();

  context.save();
  context.setLineDash([3, 10]);
  context.strokeStyle = "rgba(220, 237, 202, 0.18)";
  context.lineWidth = 1;
  [320, 640].forEach((edge) => {
    context.beginPath();
    context.moveTo(edge, 82);
    context.lineTo(edge, 425);
    context.stroke();
  });
  context.restore();
}

function drawLevelFiveZones(time) {
  const zones = [
    { x: 120, color: "rgba(255, 164, 111, 0.13)", label: "CANOPY" },
    { x: 360, color: "rgba(99, 208, 222, 0.12)", label: "GLASSWORKS" },
    { x: 600, color: "rgba(132, 218, 111, 0.13)", label: "FERN VAULT" },
    { x: 840, color: "rgba(225, 195, 91, 0.14)", label: "POLLEN HALL" }
  ];

  context.save();
  zones.forEach((zone, index) => {
    const pulse = 0.86 + Math.sin(time / 520 + index * 1.4) * 0.14;
    const haze = context.createRadialGradient(zone.x, 245, 10, zone.x, 245, 175);
    haze.addColorStop(0, zone.color);
    haze.addColorStop(1, "rgba(18, 30, 24, 0)");
    context.save();
    context.globalAlpha = pulse;
    context.fillStyle = haze;
    context.fillRect(zone.x - 175, 45, 350, 425);
    context.restore();

    context.fillStyle = "rgba(231, 240, 202, 0.62)";
    context.font = "600 8px 'Segoe UI', sans-serif";
    context.textAlign = "center";
    context.fillText(zone.label, zone.x, 514);
  });
  context.restore();

  context.save();
  context.setLineDash([2, 8]);
  context.strokeStyle = "rgba(226, 238, 205, 0.22)";
  context.lineWidth = 1;
  [240, 480, 720].forEach((edge) => {
    context.beginPath();
    context.moveTo(edge, 78);
    context.lineTo(edge, 424);
    context.stroke();
  });
  context.restore();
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

function drawEnergyNode(node, time) {
  const style = chargeStyles[node.charge];
  const selected = selectedNodeIds.includes(node.id);
  const hovered = node.id === hoveredNodeId;
  const pulse = 0.5 + Math.sin(time / 430 + node.x) * 0.5;
  const glowRadius = node.radius * 2.5 + pulse * 7;
  const glow = context.createRadialGradient(node.x, node.y, 2, node.x, node.y, glowRadius);
  glow.addColorStop(0, style.glow);
  glow.addColorStop(1, "rgba(20, 32, 27, 0)");
  context.fillStyle = glow;
  context.fillRect(
    node.x - glowRadius,
    node.y - glowRadius,
    glowRadius * 2,
    glowRadius * 2
  );

  context.strokeStyle = style.glow;
  context.lineWidth = 1.5;
  context.beginPath();
  context.ellipse(node.x, node.y, node.radius + 5, node.radius + 9, time / 1800, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = "#88ac73";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(node.x + 3, node.y + node.radius - 1);
  context.quadraticCurveTo(node.x + 8, node.y + 21, node.x + 17, node.y + 22);
  context.stroke();
  drawLeaf(node.x + 7, node.y + 16, 0.2, 13, 4, "#a9c77d");

  const orb = context.createRadialGradient(
    node.x - 5,
    node.y - 7,
    1,
    node.x,
    node.y,
    node.radius
  );
  orb.addColorStop(0, "#f5f0d7");
  orb.addColorStop(0.35, style.color);
  orb.addColorStop(1, style.darkColor);
  context.fillStyle = orb;
  context.beginPath();
  context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = style.color;
  context.lineWidth = 1.5;
  context.stroke();

  context.fillStyle = "#21332b";
  context.font = "bold 17px 'Segoe UI', sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(style.symbol, node.x, node.y + 1);

  if (selected || hovered) {
    context.save();
    context.setLineDash(selected ? [4, 4] : []);
    context.lineDashOffset = selected ? -time / 70 : 0;
    context.shadowColor = style.color;
    context.shadowBlur = hovered ? 12 : 0;
    context.strokeStyle = selected ? "#f4f0ce" : "#ffffff";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(
      node.x,
      node.y,
      node.radius + (selected ? 12 + pulse * 2 : 8),
      0,
      Math.PI * 2
    );
    context.stroke();
    context.restore();
  }

  const labelY = node.y - 57;
  context.fillStyle = "rgba(17, 30, 24, 0.84)";
  context.fillRect(node.x - 46, labelY, 92, 32);
  context.strokeStyle = selected
    ? "#f4f0ce"
    : hovered ? style.color : "rgba(205, 222, 191, 0.42)";
  context.lineWidth = selected || hovered ? 1.5 : 1;
  context.strokeRect(node.x - 46, labelY, 92, 32);
  context.font = "600 10px 'Segoe UI', sans-serif";
  context.fillStyle = "#e6ecd9";
  context.fillText(node.id, node.x, labelY + 11);
  context.font = "600 9px 'Segoe UI', sans-serif";
  context.fillStyle = style.color;
  context.fillText(style.label, node.x, labelY + 24);
}

function drawNodes(time) {
  nodes.forEach((node) => drawEnergyNode(node, time));
}

function getSelectedNodes() {
  return selectedNodeIds.map((id) => nodes.find((node) => node.id === id));
}

function hasCompletedRail(startNode, targetNode) {
  return completedRails.some(
    (rail) =>
      (rail.startId === startNode.id && rail.targetId === targetNode.id) ||
      (rail.startId === targetNode.id && rail.targetId === startNode.id)
  );
}

function getConnectedNodeIds(startId) {
  const connectedIds = new Set([startId]);
  const pendingIds = [startId];

  while (pendingIds.length > 0) {
    const currentId = pendingIds.pop();
    completedRails.forEach((rail) => {
      let neighborId = null;
      if (rail.startId === currentId) neighborId = rail.targetId;
      if (rail.targetId === currentId) neighborId = rail.startId;
      if (neighborId && !connectedIds.has(neighborId)) {
        connectedIds.add(neighborId);
        pendingIds.push(neighborId);
      }
    });
  }

  return connectedIds;
}

function validateRailConnection(startNode, targetNode) {
  if (startNode.charge === targetNode.charge) {
    return {
      valid: false,
      message: `Invalid connection: ${startNode.id} and ${targetNode.id} are both ${startNode.charge}.`
    };
  }

  const networkIds = new Set([
    ...getConnectedNodeIds(startNode.id),
    ...getConnectedNodeIds(targetNode.id)
  ]);
  const chargeOwners = new Map();
  for (const nodeId of networkIds) {
    const node = nodes.find((candidate) => candidate.id === nodeId);
    if (!node) continue;

    const sameChargeNode = chargeOwners.get(node.charge);
    if (sameChargeNode) {
      return {
        valid: false,
        message: `Invalid rail network: ${sameChargeNode.id} and ${node.id} are both ${node.charge}.`
      };
    }
    chargeOwners.set(node.charge, node);
  }

  return { valid: true, message: "Opposite-charge connection is valid." };
}

function validateSelectedConnection() {
  if (selectedNodeIds.length !== 2) {
    return { valid: false, message: "Select two nodes before connecting them." };
  }
  const [startNode, targetNode] = getSelectedNodes();
  return validateRailConnection(startNode, targetNode);
}

function selectedPairAlreadyConnected() {
  if (selectedNodeIds.length !== 2) return false;
  const [startNode, targetNode] = getSelectedNodes();
  return hasCompletedRail(startNode, targetNode);
}

function isLaserAligned() {
  if (!laserAlignment.active || selectedNodeIds.length !== 2) return false;

  const [startNode, targetNode] = getSelectedNodes();
  if (!startNode || !targetNode) return false;

  const targetAngle = Math.atan2(targetNode.y - startNode.y, targetNode.x - startNode.x);
  const angleDifference = Math.atan2(
    Math.sin(laserAlignment.angle - targetAngle),
    Math.cos(laserAlignment.angle - targetAngle)
  );
  const tolerance = (levels[currentLevel].alignmentToleranceDegrees * Math.PI) / 180;
  return Math.abs(angleDifference) <= tolerance;
}

function getAlignmentPreviewEnd(startNode, targetNode) {
  const distance = Math.hypot(targetNode.x - startNode.x, targetNode.y - startNode.y);
  return {
    x: startNode.x + Math.cos(laserAlignment.angle) * distance,
    y: startNode.y + Math.sin(laserAlignment.angle) * distance
  };
}

function distanceToSegment(point, start, end) {
  const segmentX = end.x - start.x;
  const segmentY = end.y - start.y;
  const segmentLengthSquared = segmentX * segmentX + segmentY * segmentY;
  if (segmentLengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);

  const projection = Math.max(
    0,
    Math.min(
      1,
      ((point.x - start.x) * segmentX + (point.y - start.y) * segmentY) /
        segmentLengthSquared
    )
  );
  const nearestX = start.x + projection * segmentX;
  const nearestY = start.y + projection * segmentY;
  return Math.hypot(point.x - nearestX, point.y - nearestY);
}

function updateSporePositions(time) {
  const levelSporeSources = levels[currentLevel].sporeSources;
  if (levelSporeSources.length === 0) {
    sporePositions = [];
    sporeInterfering = false;
    return;
  }

  sporePositions = levelSporeSources.map((spore) => ({
    x: spore.x + Math.sin(time * spore.speed + spore.phase) * spore.amplitudeX,
    y: spore.y + Math.sin(time * spore.speed * 0.8 + spore.phase + 1.1) * spore.amplitudeY,
    radius: spore.radius,
    zone: spore.zone || "",
    glowColor: spore.glowColor,
    coreColor: spore.coreColor,
    moteColor: spore.moteColor
  }));
  sporeInterfering = false;

  if (!laserAlignment.active || selectedNodeIds.length !== 2) return;
  const [startNode, targetNode] = getSelectedNodes();
  if (!startNode || !targetNode) return;
  const previewEnd = getAlignmentPreviewEnd(startNode, targetNode);
  sporeInterfering = sporePositions.some(
    (spore) =>
      distanceToSegment(spore, startNode, previewEnd) <= spore.radius + 12
  );
}

function updateRailContamination(time) {
  completedRails.forEach((rail) => {
    if (currentLevel === 1) {
      rail.sporeContact = false;
      rail.contaminatedUntil = 0;
      rail.contaminated = false;
      rail.active = true;
      rail.contaminationZones = [];
      return;
    }

    const startNode = nodes.find((node) => node.id === rail.startId);
    const targetNode = nodes.find((node) => node.id === rail.targetId);
    if (!startNode || !targetNode) return;

    const contactingSpores = sporePositions.filter(
      (spore) =>
        distanceToSegment(spore, startNode, targetNode) <=
        spore.radius + railCollisionMargin
    );
    rail.sporeContact = contactingSpores.length > 0;
    if (rail.sporeContact) {
      rail.contaminationZones = [...new Set(
        contactingSpores.map((spore) => spore.zone).filter(Boolean)
      )];
    }
    if (rail.sporeContact) rail.contaminatedUntil = time + railRecoveryDelay;
    rail.contaminated = rail.sporeContact || time < rail.contaminatedUntil;
    rail.active = !rail.contaminated;
  });
}

function drawSpores(time) {
  sporePositions.forEach((spore, index) => {
    const pulse = 0.75 + Math.sin(time / 180 + index * 2) * 0.25;
    const glowRadius = spore.radius * 3.2;
    const glow = context.createRadialGradient(
      spore.x,
      spore.y,
      1,
      spore.x,
      spore.y,
      glowRadius
    );
    glow.addColorStop(0, spore.glowColor || "rgba(221, 239, 157, 0.58)");
    glow.addColorStop(1, "rgba(171, 210, 105, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(spore.x, spore.y, glowRadius, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = spore.moteColor || `rgba(217, 239, 159, ${0.22 * pulse})`;
    for (let mote = 1; mote <= 3; mote += 1) {
      context.beginPath();
      context.arc(
        spore.x - mote * 7,
        spore.y + Math.sin(time / 170 + mote + index) * 3,
        Math.max(1.5, spore.radius * (0.28 - mote * 0.035)),
        0,
        Math.PI * 2
      );
      context.fill();
    }

    context.fillStyle = spore.coreColor || "rgba(234, 245, 183, 0.86)";
    context.beginPath();
    context.arc(spore.x, spore.y, spore.radius * 0.55, 0, Math.PI * 2);
    context.fill();
  });
}

function drawLaserBeam(start, end, time, aligned, invalid = false, warning = false) {
  const pulse = 0.5 + Math.sin(time / 130) * 0.5;
  const glowColor = invalid ? "#ff5966" : warning ? "#ffbd72" : aligned ? "#b9ffc1" : "#ffbd72";
  const beamColor = invalid
    ? "rgba(255, 91, 103, 0.96)"
    : warning
      ? "rgba(255, 190, 112, 0.9)"
      : aligned ? "rgba(199, 255, 201, 0.96)" : "rgba(255, 190, 112, 0.82)";
  context.save();
  context.lineCap = "round";
  context.shadowColor = glowColor;
  context.shadowBlur = 10 + pulse * 10;
  context.strokeStyle = beamColor;
  context.lineWidth = aligned || invalid || warning ? 3.5 : 2.5;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();

  context.shadowBlur = 0;
  context.strokeStyle = "rgba(255, 249, 218, 0.96)";
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

function drawRailCreationEffect(rail, startNode, targetNode, time) {
  const age = time - rail.createdAt;
  if (age < 0 || age > 900) return;

  const progress = age / 900;
  [startNode, targetNode].forEach((node) => {
    context.save();
    context.globalAlpha = 1 - progress;
    context.strokeStyle = "#dcffc4";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(node.x, node.y, node.radius + 9 + progress * 24, 0, Math.PI * 2);
    context.stroke();

    for (let spark = 0; spark < 6; spark += 1) {
      const angle = (Math.PI * 2 * spark) / 6 + progress;
      context.beginPath();
      context.moveTo(
        node.x + Math.cos(angle) * (node.radius + 8),
        node.y + Math.sin(angle) * (node.radius + 8)
      );
      context.lineTo(
        node.x + Math.cos(angle) * (node.radius + 17),
        node.y + Math.sin(angle) * (node.radius + 17)
      );
      context.stroke();
    }
    context.restore();
  });
}

function drawCompletedRails(time) {
  completedRails.forEach((rail) => {
    const startNode = nodes.find((node) => node.id === rail.startId);
    const targetNode = nodes.find((node) => node.id === rail.targetId);
    if (startNode && targetNode) {
      if (rail.active === false || rail.contaminated) {
        drawContaminatedRail(startNode, targetNode, time);
      } else {
        drawLaserBeam(startNode, targetNode, time, true);
        drawRailCreationEffect(rail, startNode, targetNode, time);
      }
    }
  });
}

function drawContaminatedRail(startNode, targetNode, time) {
  const deltaX = targetNode.x - startNode.x;
  const deltaY = targetNode.y - startNode.y;
  const length = Math.hypot(deltaX, deltaY);
  const gap = Math.min(24, length * 0.14);
  const midpoint = { x: (startNode.x + targetNode.x) / 2, y: (startNode.y + targetNode.y) / 2 };
  const gapX = (deltaX / length) * gap * 0.5;
  const gapY = (deltaY / length) * gap * 0.5;

  context.save();
  context.lineCap = "round";
  context.setLineDash([8, 6]);
  context.shadowColor = "#ff8c65";
  context.shadowBlur = 12 + Math.sin(time / 110) * 4;
  context.strokeStyle = "rgba(255, 131, 96, 0.9)";
  context.lineWidth = 3.5;
  context.beginPath();
  context.moveTo(startNode.x, startNode.y);
  context.lineTo(midpoint.x - gapX, midpoint.y - gapY);
  context.moveTo(midpoint.x + gapX, midpoint.y + gapY);
  context.lineTo(targetNode.x, targetNode.y);
  context.stroke();
  context.setLineDash([]);
  context.shadowBlur = 0;
  context.fillStyle = "rgba(255, 183, 118, 0.78)";
  context.beginPath();
  context.arc(midpoint.x, midpoint.y, 4 + Math.sin(time / 130) * 1.5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawAlignmentGuide(time) {
  if (!laserAlignment.active || selectedNodeIds.length !== 2) return;

  const [startNode, targetNode] = getSelectedNodes();
  const validation = validateRailConnection(startNode, targetNode);
  const previewEnd = getAlignmentPreviewEnd(startNode, targetNode);
  context.save();
  context.setLineDash([4, 6]);
  context.strokeStyle = !validation.valid
    ? "rgba(255, 91, 103, 0.88)"
    : sporeInterfering
      ? "rgba(255, 192, 109, 0.9)"
      : "rgba(238, 241, 206, 0.68)";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(startNode.x, startNode.y);
  context.lineTo(targetNode.x, targetNode.y);
  context.stroke();
  context.restore();

  drawLaserBeam(
    startNode,
    previewEnd,
    time,
    laserAlignment.aligned && validation.valid && !sporeInterfering,
    !validation.valid,
    sporeInterfering && validation.valid
  );
}

function renderScene(time = gameClock) {
  context.clearRect(0, 0, sceneWidth, sceneHeight);
  drawBackground();
  drawGlasshouse();
  drawPlatforms();
  if (currentLevel === 4) drawLevelFourZones(time);
  if (currentLevel === 5) drawLevelFiveZones(time);
  if (currentLevel === 3) drawSuspendedChasms(time);
  if (currentLevel === 5) drawSuspendedChasms(time, levels[5].chasms);
  drawPlant(115, 429, 1.3, "#668f5b", "wide");
  drawPlant(348, 416, 1.05, "#7ca768", "slim");
  drawPlant(645, 433, 1.2, "#719b61", "wide");
  drawPlant(862, 420, 1.15, "#829f62", "slim");
  drawEnvironmentalDetails();
  drawCompletedRails(time);
  drawAlignmentGuide(time);
  drawSpores(time);
  drawNodes(time);
  drawTheodolite();
  drawPlayer();
}

function drawTheodolite() {
  const { x, y } = theodolite;
  const angle = theodolite.selected
    ? Math.atan2(aimPoint.y - y, aimPoint.x - x)
    : -Math.PI / 5;

  if (theodolite.selected) {
    context.save();
    context.setLineDash([5, 7]);
    context.strokeStyle = "rgba(228, 239, 191, 0.62)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(aimPoint.x, aimPoint.y);
    context.stroke();
    context.restore();

    context.strokeStyle = "#e4efbf";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(aimPoint.x, aimPoint.y, 9, 0, Math.PI * 2);
    context.moveTo(aimPoint.x - 13, aimPoint.y);
    context.lineTo(aimPoint.x + 13, aimPoint.y);
    context.moveTo(aimPoint.x, aimPoint.y - 13);
    context.lineTo(aimPoint.x, aimPoint.y + 13);
    context.stroke();
  }

  context.save();
  context.lineCap = "round";
  context.lineWidth = 5;
  context.strokeStyle = "#58665b";
  context.beginPath();
  context.moveTo(x, y + 9);
  context.lineTo(x - 25, 432);
  context.moveTo(x, y + 9);
  context.lineTo(x + 25, 432);
  context.moveTo(x, y + 9);
  context.lineTo(x + 3, 432);
  context.stroke();

  context.translate(x, y);
  context.rotate(angle);
  const tube = context.createLinearGradient(0, -7, 0, 7);
  tube.addColorStop(0, "#d4cda2");
  tube.addColorStop(0.48, "#687e68");
  tube.addColorStop(1, "#394c40");
  context.fillStyle = tube;
  context.fillRect(-6, -7, 43, 14);
  context.fillStyle = "#d4cda2";
  context.fillRect(29, -9, 7, 18);
  context.fillStyle = "#24352e";
  context.beginPath();
  context.arc(38, 0, 7, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#d4cda2";
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = "#82956a";
  context.beginPath();
  context.arc(0, 0, 10, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawPlayer() {
  const stride = player.moving ? Math.sin(player.walkPhase) * 5 : 0;
  context.save();
  context.translate(player.x, player.y);
  context.scale(player.facing, 1);
  context.lineCap = "round";

  context.fillStyle = "rgba(13, 23, 18, 0.42)";
  context.beginPath();
  context.ellipse(0, 1, 13, 4, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#342f28";
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(-4, -13);
  context.lineTo(-5 - stride, -3);
  context.moveTo(4, -13);
  context.lineTo(5 + stride, -3);
  context.stroke();
  context.strokeStyle = "#d2b88b";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(-5 - stride, -3);
  context.lineTo(-9 - stride, -1);
  context.moveTo(5 + stride, -3);
  context.lineTo(9 + stride, -1);
  context.stroke();

  context.fillStyle = "#536d4d";
  context.beginPath();
  context.moveTo(-9, -31);
  context.quadraticCurveTo(0, -35, 9, -31);
  context.lineTo(8, -13);
  context.lineTo(-8, -13);
  context.closePath();
  context.fill();
  context.fillStyle = "#9c6f4f";
  context.fillRect(-10, -31, 4, 15);
  context.strokeStyle = "#536d4d";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(-7, -28);
  context.lineTo(-12 + stride * 0.4, -19);
  context.moveTo(7, -28);
  context.lineTo(12 - stride * 0.4, -19);
  context.stroke();

  const breathing = player.moving ? 0 : Math.sin(player.walkPhase) * 0.7;
  context.fillStyle = "#e5bf91";
  context.beginPath();
  context.arc(0, -39 - breathing, 7, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#344538";
  context.beginPath();
  context.ellipse(0, -44 - breathing, 10, 4, 0, Math.PI, Math.PI * 2);
  context.fill();
  context.fillRect(-7, -45 - breathing, 14, 3);

  context.fillStyle = "#e7d19c";
  context.beginPath();
  context.moveTo(-6, -29);
  context.lineTo(0, -25);
  context.lineTo(5, -30);
  context.lineTo(3, -19);
  context.closePath();
  context.fill();
  context.restore();
}

function formatLevelTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function updateHud(time = gameClock) {
  const position = `${Math.round(player.x)}, ${Math.round(player.y)}`;
  const nodeSelection = selectedNodeIds
    .map((id) => nodes.find((node) => node.id === id))
    .map((node) => `${node.id} · ${node.charge.toUpperCase()}`)
    .join(" → ") || "None";
  const requiredRails = levels[currentLevel].requiredRails;
  const levelScore = String(completedRails.length * 100);
  const elapsedTime = levelComplete ? levelElapsedMs : Math.max(0, time - levelStartedAt);
  const formattedLevelTime = formatLevelTime(elapsedTime);
  const levelProgress =
    `${Math.min(completedRails.length, requiredRails)} / ${requiredRails} required rails`;
  const tutorialInstruction = getTutorialInstruction();
  const contaminatedRails = completedRails.filter((rail) => rail.contaminated);
  const contaminatedRailCount = contaminatedRails.length;
  const builtRailCount = completedRails.length;
  const railContaminationCount = `${contaminatedRailCount} / ${builtRailCount} built rails`;
  const validation = laserAlignment.active ? validateSelectedConnection() : null;
  const displayedAlignmentMessage =
    laserAlignment.active && validation.valid && sporeInterfering
      ? "Spore drift crosses the beam. Wait for a clear timing window."
      : alignmentMessage;
  let contaminationMessage = "No spores in this level.";
  let contaminationState = "clear";
  if (currentLevel >= 2) {
    const contactingRails = contaminatedRails.filter((rail) => rail.sporeContact);
    if (contaminatedRailCount > 0 && contactingRails.length > 0) {
      const railNames = contactingRails
        .map((rail) => `${rail.startId}–${rail.targetId}`)
        .join(", ");
      const zoneNames = [...new Set(
        contactingRails.flatMap((rail) => rail.contaminationZones || [])
      )];
      const zoneDescription = zoneNames.length > 0
        ? `${zoneNames.join(" and ")} zone spores are crossing`
        : "Spores are crossing";
      contaminationMessage = `${zoneDescription} ${railNames}. Affected rails are disabled until they clear.`;
      contaminationState = "blocked";
    } else if (contaminatedRailCount > 0) {
      const railNames = contaminatedRails
        .map((rail) => `${rail.startId}–${rail.targetId}`)
        .join(", ");
      const remaining = Math.max(
        ...contaminatedRails.map((rail) => Math.max(0, rail.contaminatedUntil - time))
      );
      contaminationMessage =
        `Rails recovering: ${railNames}. Active again in ${(remaining / 1000).toFixed(1)}s.`;
      contaminationState = "warning";
    } else if (laserAlignment.active && sporeInterfering) {
      contaminationMessage = "Spore drift in beam path — wait for a clear window.";
      contaminationState = "blocked";
    } else if (laserAlignment.active) {
      contaminationMessage = "Beam path clear — confirm before spores drift back.";
      contaminationState = "clear";
    } else {
      contaminationMessage = "Spore drift active — time alignment for a clear beam path.";
      contaminationState = "warning";
    }
  }

  if (displayedPosition !== position) {
    positionOutput.value = position;
    displayedPosition = position;
  }
  if (displayedNodeSelection !== nodeSelection) {
    selectedNodeOutput.value = nodeSelection;
    displayedNodeSelection = nodeSelection;
  }
  const railCount = String(completedRails.length);
  if (displayedRailCount !== railCount) {
    railCountOutput.value = railCount;
    displayedRailCount = railCount;
  }
  if (displayedLevelProgress !== levelProgress) {
    levelProgressOutput.value = levelProgress;
    displayedLevelProgress = levelProgress;
  }
  if (displayedCurrentLevel !== String(currentLevel)) {
    currentLevelOutput.value = String(currentLevel);
    displayedCurrentLevel = String(currentLevel);
  }
  if (displayedScore !== levelScore) {
    scoreOutput.value = levelScore;
    displayedScore = levelScore;
  }
  if (displayedLevelTime !== formattedLevelTime) {
    levelTimerOutput.value = formattedLevelTime;
    displayedLevelTime = formattedLevelTime;
  }
  railProgress.max = requiredRails;
  railProgress.value = Math.min(completedRails.length, requiredRails);
  railProgress.setAttribute(
    "aria-valuetext",
    `${Math.min(completedRails.length, requiredRails)} of ${requiredRails} rails complete`
  );
  if (displayedContamination !== contaminationMessage) {
    contaminationOutput.value = contaminationMessage;
    displayedContamination = contaminationMessage;
  }
  contaminationRow.hidden = currentLevel < 2;
  railContaminationRow.hidden = currentLevel < 2;
  if (displayedRailContaminationCount !== railContaminationCount) {
    railContaminationCountOutput.value = railContaminationCount;
    displayedRailContaminationCount = railContaminationCount;
  }
  contaminationMeter.max = Math.max(builtRailCount, 1);
  contaminationMeter.value = contaminatedRailCount;
  contaminationMeter.dataset.state = contaminatedRailCount > 0
    ? contaminatedRails.some((rail) => rail.sporeContact) ? "blocked" : "warning"
    : "clear";
  contaminationMeter.setAttribute(
    "aria-valuetext",
    `${contaminatedRailCount} of ${builtRailCount} built rails disabled`
  );
  contaminationOutput.dataset.state = contaminationState;
  levelOneButton.setAttribute("aria-pressed", String(currentLevel === 1));
  levelTwoButton.disabled = unlockedLevel < 2;
  levelTwoButton.textContent = unlockedLevel < 2 ? "Level 2 (Locked)" : "Level 2";
  levelTwoButton.setAttribute("aria-pressed", String(currentLevel === 2));
  levelThreeButton.disabled = unlockedLevel < 3;
  levelThreeButton.textContent = unlockedLevel < 3 ? "Level 3 (Locked)" : "Level 3";
  levelThreeButton.setAttribute("aria-pressed", String(currentLevel === 3));
  levelFourButton.disabled = unlockedLevel < 4;
  levelFourButton.textContent = unlockedLevel < 4 ? "Level 4 (Locked)" : "Level 4";
  levelFourButton.setAttribute("aria-pressed", String(currentLevel === 4));
  levelFiveButton.disabled = unlockedLevel < 5;
  levelFiveButton.textContent = unlockedLevel < 5 ? "Level 5 (Locked)" : "Level 5";
  levelFiveButton.setAttribute("aria-pressed", String(currentLevel === 5));
  levelOneButton.setAttribute("aria-label", "Level 1 — unlocked");
  levelTwoButton.setAttribute(
    "aria-label",
    unlockedLevel < 2 ? "Level 2 — locked" : "Level 2 — unlocked"
  );
  levelThreeButton.setAttribute(
    "aria-label",
    unlockedLevel < 3 ? "Level 3 — locked" : "Level 3 — unlocked"
  );
  levelFourButton.setAttribute(
    "aria-label",
    unlockedLevel < 4 ? "Level 4 — locked" : "Level 4 — unlocked"
  );
  levelFiveButton.setAttribute(
    "aria-label",
    unlockedLevel < 5 ? "Level 5 — locked" : "Level 5 — unlocked"
  );
  if (displayedTutorial !== tutorialInstruction) {
    tutorialOutput.value = tutorialInstruction;
    displayedTutorial = tutorialInstruction;
  }
  if (displayedInteraction !== interactionMessage) {
    interactionOutput.value = interactionMessage;
    displayedInteraction = interactionMessage;
  }
  if (displayedAlignment !== displayedAlignmentMessage) {
    alignmentOutput.value = displayedAlignmentMessage;
    displayedAlignment = displayedAlignmentMessage;
  }
  alignmentOutput.dataset.state = laserAlignment.active
    ? !validation.valid
      ? "invalid"
      : sporeInterfering
        ? "warning"
        : laserAlignment.aligned ? "valid" : "aiming"
    : levelComplete || alignmentMessage.startsWith("Rail connection confirmed") ? "valid" : "idle";
  confirmAlignmentButton.disabled = gamePaused ||
    !laserAlignment.active ||
    !laserAlignment.aligned ||
    !validation.valid ||
    sporeInterfering ||
    selectedPairAlreadyConnected();
  cancelAlignmentButton.disabled = gamePaused || !laserAlignment.active;
  pauseResumeButton.disabled = levelComplete;
  pauseResumeButton.textContent = gamePaused ? "Resume" : "Pause";
  pauseResumeButton.setAttribute("aria-pressed", String(gamePaused));
}

function getTutorialInstruction() {
  const requiredRails = levels[currentLevel].requiredRails;
  if (levelComplete) {
    return `Level ${currentLevel} complete. Restart it or choose another unlocked level.`;
  }

  if (laserAlignment.active) {
    const validation = validateSelectedConnection();
    if (!validation.valid) {
      return "Invalid charge pair. Cancel and select opposite-charge nodes.";
    }
    if (currentLevel >= 2 && sporeInterfering) {
      return "Spore drift crosses the beam. Wait until the path clears to confirm.";
    }
    return laserAlignment.aligned
      ? currentLevel >= 3
        ? `Precisely aligned within ${levels[currentLevel].alignmentToleranceDegrees}°. Create the rail to complete this step.`
        : "Aligned! Create the rail to complete this step."
      : "Step 3: Move the pointer onto the target node to align the beam.";
  }

  if (completedRails.length === 0) {
    if (selectedNodeIds.length === 0) {
      if (currentLevel === 2) {
        return "Level 2: Build 3 valid rails. Select opposite-charge nodes and watch the moving spores.";
      }
      if (currentLevel === 3) {
        return "Level 3: Build 4 valid rails in the suspended greenhouse. Align within 1.5° and watch five spore lanes.";
      }
      if (currentLevel === 4) {
        return "Level 4: Build 5 valid rails through three contamination zones. Align within 1° and time the faster spores.";
      }
      if (currentLevel === 5) {
        return "Final level: Build 6 rails across four spore zones. Align within 0.75° and bridge four suspended chasms.";
      }
      return "Step 1: Select one positive node and one negative node.";
    }
    if (selectedNodeIds.length === 1) {
      const selectedNode = nodes.find((node) => node.id === selectedNodeIds[0]);
      const neededCharge = selectedNode.charge === "positive" ? "negative" : "positive";
      return `Step 1: Select a ${neededCharge} node to pair with ${selectedNode.id}.`;
    }
    if (!validateSelectedConnection().valid) {
      return "Those nodes have the same charge. Deselect one and choose opposite charges.";
    }
    return "Step 2: Click the theodolite to begin the first alignment.";
  }

  if (selectedNodeIds.length === 0) {
    return `Rail ${completedRails.length} of ${requiredRails} complete. Select an unconnected opposite-charge pair.`;
  }
  if (selectedNodeIds.length === 1) {
    const selectedNode = nodes.find((node) => node.id === selectedNodeIds[0]);
    const neededCharge = selectedNode.charge === "positive" ? "negative" : "positive";
    return `Rail ${completedRails.length} of ${requiredRails} complete. Select an unconnected ${neededCharge} node.`;
  }
  if (!validateSelectedConnection().valid) {
    return "This pair would repeat a charge in its rail network. Choose a different pair.";
  }
  return `Rail ${completedRails.length} of ${requiredRails} complete. Click the theodolite to align the next rail.`;
}

function updatePlayer(deltaTime) {
  if (levelComplete) return;

  let horizontal = 0;
  let vertical = 0;
  if (movementKeys.has("a") || movementKeys.has("arrowleft")) horizontal -= 1;
  if (movementKeys.has("d") || movementKeys.has("arrowright")) horizontal += 1;
  if (movementKeys.has("w") || movementKeys.has("arrowup")) vertical -= 1;
  if (movementKeys.has("s") || movementKeys.has("arrowdown")) vertical += 1;

  const length = Math.hypot(horizontal, vertical);
  player.moving = length > 0;
  if (player.moving) {
    horizontal /= length;
    vertical /= length;
    player.x += horizontal * movementSpeed * deltaTime;
    player.y += vertical * movementSpeed * deltaTime;
    player.facing = horizontal === 0 ? player.facing : Math.sign(horizontal);
    player.walkPhase += deltaTime * 12;
  } else {
    player.walkPhase += deltaTime * 2.5;
  }

  player.x = Math.max(playerBounds.left, Math.min(playerBounds.right, player.x));
  player.y = Math.max(playerBounds.top, Math.min(playerBounds.bottom, player.y));
}

function getCanvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left - canvas.clientLeft) / canvas.clientWidth) * sceneWidth,
    y: ((event.clientY - bounds.top - canvas.clientTop) / canvas.clientHeight) * sceneHeight
  };
}

function findNodeAt(point) {
  return nodes.find((node) => Math.hypot(point.x - node.x, point.y - node.y) <= node.radius + 14);
}

function isTheodoliteAt(point) {
  return Math.hypot(point.x - theodolite.x, point.y - theodolite.y) < 58;
}

function updateCursor(point) {
  canvas.style.cursor = findNodeAt(point) || isTheodoliteAt(point)
    ? "pointer"
    : theodolite.selected ? "crosshair" : "default";
}

function getNodeDescription(node) {
  return `${node.id} (${chargeStyles[node.charge].symbol})`;
}

function updateAlignmentMessageForSelection() {
  if (selectedNodeIds.length === 2) {
    alignmentMessage = "Two nodes selected. Click the theodolite to begin alignment.";
  } else if (selectedNodeIds.length === 1) {
    alignmentMessage = "Select one more node before aligning a beam.";
  } else {
    alignmentMessage = "Select two nodes, then click the theodolite.";
  }
}

function beginLaserAlignment() {
  if (selectedNodeIds.length !== 2) {
    interactionMessage = "Select two nodes before starting laser alignment.";
    alignmentMessage = "Two selected nodes are required for alignment.";
    return;
  }

  const [startNode, targetNode] = getSelectedNodes();
  if (hasCompletedRail(startNode, targetNode)) {
    interactionMessage = `A permanent rail already connects ${startNode.id} and ${targetNode.id}.`;
    alignmentMessage = "Choose a different node pair to create another rail.";
    theodolite.selected = false;
    return;
  }

  const targetAngle = Math.atan2(targetNode.y - startNode.y, targetNode.x - startNode.x);
  const validation = validateRailConnection(startNode, targetNode);
  laserAlignment.active = true;
  laserAlignment.aligned = false;
  laserAlignment.angle = targetAngle + Math.PI / 12;
  theodolite.selected = true;
  if (validation.valid) {
    interactionMessage = "Theodolite selected. Move the pointer to aim.";
    alignmentMessage = `Aim the preview from ${startNode.id} toward ${targetNode.id}.`;
  } else {
    interactionMessage = validation.message;
    alignmentMessage = validation.message;
  }

  // Recompute alignment immediately against the current angle so the
  // Confirm Alignment button reflects reality right away, even before
  // the pointer moves again.
  laserAlignment.aligned = isLaserAligned();
}

function confirmLaserAlignment() {
  if (!laserAlignment.active || levelComplete) return;

  const [startNode, targetNode] = getSelectedNodes();
  const validation = validateRailConnection(startNode, targetNode);
  if (!validation.valid) {
    interactionMessage = validation.message;
    alignmentMessage = validation.message;
    return;
  }
  if (currentLevel >= 2 && sporeInterfering) {
    interactionMessage = "Spore drift is contaminating the beam. Wait for a clear window.";
    alignmentMessage = "Spore drift crosses the beam. Wait until the path clears.";
    return;
  }
  if (!isLaserAligned() || hasCompletedRail(startNode, targetNode)) return;

  completedRails.push({
    startId: startNode.id,
    targetId: targetNode.id,
    createdAt: gameClock,
    contaminatedUntil: 0,
    sporeContact: false,
    contaminated: false,
    active: true,
    contaminationZones: []
  });
  selectedNodeIds.length = 0;
  laserAlignment.active = false;
  laserAlignment.aligned = false;
  theodolite.selected = false;
  interactionMessage = `Rail created: ${startNode.id} to ${targetNode.id}.`;
  alignmentMessage = `Rail connection confirmed between ${startNode.id} and ${targetNode.id}.`;

  if (completedRails.length >= levels[currentLevel].requiredRails) {
    completeCurrentLevel();
  }
}

function completeCurrentLevel() {
  if (currentLevel < 5 && currentLevel + 1 > unlockedLevel) {
    unlockedLevel = currentLevel + 1;
    localStorage.setItem(unlockStorageKey, String(unlockedLevel));
  }
  levelElapsedMs = Math.max(0, gameClock - levelStartedAt);
  levelComplete = true;
  laserAlignment.active = false;
  laserAlignment.aligned = false;
  theodolite.selected = false;
  completionOverlay.hidden = false;
  completionKicker.textContent = `LEVEL ${currentLevel} COMPLETE`;
  completionTitle.textContent = [
    "",
    "The conservatory is connected!",
    "The drifting spores are outpaced!",
    "The suspended viaducts are complete!",
    "The three contamination zones are bridged!",
    "The final viaduct blooms!"
  ][currentLevel];
  completionCopy.textContent = [
    "",
    "You built both straight, opposite-charge viaduct rails.",
    "You built three valid viaduct rails while navigating the moving spore drift.",
    "You built four valid viaducts in the suspended-chasm greenhouse while navigating five spore lanes.",
    "You built five valid rails through the faster Canopy, Atrium, and Rootwalk spore zones.",
    "You built six rails through four fast spore zones and bridged every suspended chasm."
  ][currentLevel];
  completionCopy.textContent += currentLevel < 5
    ? ` Level ${currentLevel + 1} is unlocked and saved for your next visit.`
    : " All five levels are complete.";
  restartLevelButton.textContent = `Restart Level ${currentLevel}`;
  continueLevelButton.hidden = currentLevel >= 5;
  if (currentLevel < 5) {
    continueLevelButton.textContent = `Continue to Level ${currentLevel + 1}`;
  }
  returnPreviousLevelButton.hidden = currentLevel === 1;
  if (currentLevel > 1) {
    returnPreviousLevelButton.textContent = `Return to Level ${currentLevel - 1}`;
  }
  interactionMessage = `Level ${currentLevel} complete. All required viaducts are connected.`;
  alignmentMessage = `Objective complete — all ${levels[currentLevel].requiredRails} rails are built.`;
  updateHud();
}

function restartCurrentLevel() {
  completedRails.length = 0;
  selectedNodeIds.length = 0;
  gamePaused = false;
  pauseOverlay.hidden = true;
  levelComplete = false;
  levelStartedAt = gameClock;
  levelElapsedMs = 0;
  laserAlignment.active = false;
  laserAlignment.angle = 0;
  laserAlignment.aligned = false;
  theodolite.selected = false;
  aimPoint.x = 850;
  aimPoint.y = 220;
  player.x = 425;
  player.y = 416;
  player.facing = 1;
  player.moving = false;
  player.walkPhase = 0;
  movementKeys.clear();
  hoveredNodeId = null;
  canvas.style.cursor = "default";
  completionOverlay.hidden = true;
  interactionMessage = "Click the instrument to select it.";
  alignmentMessage = "Select two nodes, then click the theodolite.";
  updateSporePositions(gameClock);
  updateHud(gameClock);
  renderScene(gameClock);
}

function togglePause() {
  if (levelComplete) return;

  gamePaused = !gamePaused;
  if (gamePaused) movementKeys.clear();
  pauseOverlay.hidden = !gamePaused;
  updateHud(gameClock);
  renderScene(gameClock);
}

function startLevel(levelNumber) {
  if (!Number.isInteger(levelNumber) || levelNumber < 1 ||
      levelNumber > unlockedLevel || !levels[levelNumber]) {
    return;
  }
  currentLevel = levelNumber;
  nodes = levels[currentLevel].nodes;
  restartCurrentLevel();
}

function cancelLaserAlignment() {
  if (!laserAlignment.active) return;

  laserAlignment.active = false;
  laserAlignment.aligned = false;
  theodolite.selected = false;
  interactionMessage = "Laser alignment canceled.";
  alignmentMessage = "Alignment canceled. Your selected nodes are unchanged.";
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
  renderScene(gameClock);
}

function gameLoop(time) {
  const elapsedMs = Math.max(0, time - gameLoop.previousTime);
  gameLoop.previousTime = time;
  if (!gamePaused) {
    const deltaTime = Math.min(elapsedMs / 1000, 0.05);
    gameClock += Math.min(elapsedMs, 50);
    updateSporePositions(gameClock);
    updateRailContamination(gameClock);
    updatePlayer(deltaTime);
  }

  // FIX: Recompute laser alignment every frame (not only inside the
  // pointermove handler). Without this, `laserAlignment.aligned` could
  // stay stale/false whenever the mouse wasn't actively moving right
  // after the theodolite was activated, which kept the Confirm
  // Alignment / Create Rail button permanently disabled even when the
  // beam was geometrically aligned with the target node.
  if (laserAlignment.active) {
    laserAlignment.aligned = isLaserAligned();
  }

  updateHud(gameClock);
  renderScene(gameClock);
  requestAnimationFrame(gameLoop);
}

gameLoop.previousTime = 0;
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"].includes(key)) {
    event.preventDefault();
    if (!gamePaused) movementKeys.add(key);
  }
});
window.addEventListener("keyup", (event) => {
  movementKeys.delete(event.key.toLowerCase());
});
window.addEventListener("blur", () => movementKeys.clear());
canvas.addEventListener("pointermove", (event) => {
  if (levelComplete || gamePaused) return;

  const point = getCanvasPoint(event);
  const hoveredNode = findNodeAt(point);
  hoveredNodeId = hoveredNode ? hoveredNode.id : null;
  if (theodolite.selected) {
    aimPoint.x = Math.max(0, Math.min(sceneWidth, point.x));
    aimPoint.y = Math.max(0, Math.min(sceneHeight, point.y));
  }
  if (laserAlignment.active) {
    const [startNode, targetNode] = getSelectedNodes();
    laserAlignment.angle = Math.atan2(point.y - startNode.y, point.x - startNode.x);
    laserAlignment.aligned = isLaserAligned();
    const validation = validateRailConnection(startNode, targetNode);
    if (!validation.valid) {
      interactionMessage = validation.message;
      alignmentMessage = validation.message;
    } else {
      alignmentMessage = laserAlignment.aligned
        ? `Aligned! Confirm the beam from ${startNode.id} to ${targetNode.id}.`
        : `Adjust the beam until it reaches ${targetNode.id}.`;
    }
  }
  updateCursor(point);
});
canvas.addEventListener("pointerleave", () => {
  hoveredNodeId = null;
  canvas.style.cursor = theodolite.selected ? "crosshair" : "default";
});
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || levelComplete || gamePaused) return;

  const point = getCanvasPoint(event);
  const clickedNode = findNodeAt(point);
  if (clickedNode) {
    if (laserAlignment.active) cancelLaserAlignment();

    const selectedIndex = selectedNodeIds.indexOf(clickedNode.id);
    if (selectedIndex !== -1) {
      selectedNodeIds.splice(selectedIndex, 1);
      const remainingNode = nodes.find((node) => selectedNodeIds.includes(node.id));
      interactionMessage = remainingNode
        ? `${clickedNode.id} deselected. ${remainingNode.id} remains selected.`
        : `${clickedNode.id} deselected. No nodes selected.`;
      updateAlignmentMessageForSelection();
    } else if (selectedNodeIds.length === 2) {
      interactionMessage = "Two nodes already selected. Deselect one before choosing another.";
      alignmentMessage = "Deselect a node before selecting a different pair.";
    } else {
      selectedNodeIds.push(clickedNode.id);
      theodolite.selected = false;
      interactionMessage = selectedNodeIds.length === 1
        ? `${clickedNode.id} selected · ${clickedNode.charge} charge. Select one more node.`
        : `Two nodes selected: ${selectedNodeIds.map((id) => getNodeDescription(nodes.find((node) => node.id === id))).join(" and ")}.`;
      updateAlignmentMessageForSelection();
    }
  } else if (isTheodoliteAt(point)) {
    if (laserAlignment.active) {
      cancelLaserAlignment();
    } else if (selectedNodeIds.length === 2) {
      beginLaserAlignment();
    } else {
      theodolite.selected = !theodolite.selected;
      interactionMessage = theodolite.selected
        ? "Selected — move the pointer to aim."
        : "Theodolite deselected.";
      alignmentMessage = selectedNodeIds.length === 1
        ? "Select one more node before aligning a beam."
        : "Select two nodes, then click the theodolite.";
    }
  } else if (!laserAlignment.active && (theodolite.selected || selectedNodeIds.length > 0)) {
    theodolite.selected = false;
    selectedNodeIds.length = 0;
    interactionMessage = "Selection cleared.";
    updateAlignmentMessageForSelection();
  }
  updateCursor(point);
});
confirmAlignmentButton.addEventListener("click", confirmLaserAlignment);
cancelAlignmentButton.addEventListener("click", cancelLaserAlignment);
restartLevelButton.addEventListener("click", restartCurrentLevel);
restartCurrentLevelButton.addEventListener("click", restartCurrentLevel);
pauseResumeButton.addEventListener("click", togglePause);
continueLevelButton.addEventListener("click", () => startLevel(currentLevel + 1));
returnPreviousLevelButton.addEventListener("click", () => startLevel(currentLevel - 1));
levelOneButton.addEventListener("click", () => startLevel(1));
levelTwoButton.addEventListener("click", () => startLevel(2));
levelThreeButton.addEventListener("click", () => startLevel(3));
levelFourButton.addEventListener("click", () => startLevel(4));
levelFiveButton.addEventListener("click", () => startLevel(5));
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
updateHud();
requestAnimationFrame(gameLoop);