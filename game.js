"use strict";

const canvas = document.getElementById("game-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error('Required canvas element "#game-canvas" was not found.');
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("A 2D canvas context could not be created.");
}

context.fillStyle = "#24372b";
context.fillRect(0, 0, canvas.width, canvas.height);
