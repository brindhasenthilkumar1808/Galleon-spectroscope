import { createCanvasEngine, WORLD } from "./engine.js";
import { drawWreck } from "./environment.js";

const canvas = document.querySelector("#game-canvas");

function render(context) {
  drawWreck(context);
  context.fillStyle = "#b8d3c7";
  context.font = "16px Georgia, serif";
  context.textAlign = "center";
  context.fillText("The galleon sleeps below.", WORLD.width / 2, WORLD.height / 2);
}

createCanvasEngine(canvas, render);
