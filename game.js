
"use strict";

(() => {
  const worldScreen = document.getElementById("world-screen");

  if (!worldScreen) {
    console.error("World screen not found.");
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.id = "nova-city-canvas";

  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "0",
    pointerEvents: "none"
  });

  worldScreen.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let running = false;
  let animationFrame = null;

  let player = { x: 0, y: 0 };
  let weather = "Clear";
  let traffic = 0;

  const buildings = [];

  function resize() {
    const rect = worldScreen.getBoundingClientRect();

    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);

    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    createBuildings();
  }

  function createBuildings() {
    buildings.length = 0;

    const colors = [
      "#172d49",
      "#203d5c",
      "#253653",
      "#183c4e",
      "#293b61",
      "#164354"
    ];

    const spacing = 105;

    for (let x = -spacing; x < width + spacing; x += spacing) {
      for (let side of [-1, 1]) {
        const h = 90 + Math.random() * 130;

        buildings.push({
          x: x + Math.random() * 25,
          y: side === -1 ? 75 : height - h - 75,
          w: 75 + Math.random() * 25,
          h,
          color: colors[
            Math.floor(Math.random() * colors.length)
          ],
          lights: Math.random() > 0.3
        });
      }
    }
  }

  function drawBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, height);

    sky.addColorStop(0, "#071629");
    sky.addColorStop(0.55, "#102d45");
    sky.addColorStop(1, "#07111d");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
  }

  function drawBuildings() {
    buildings.forEach(building => {
      const x = building.x - player.x * 0.15;
      const y = building.y + player.y * 0.1;

      ctx.fillStyle = building.color;
      ctx.fillRect(x, y, building.w, building.h);

      ctx.strokeStyle = "#3d7899";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, building.w, building.h);

      if (building.lights) {
        for (let wy = y + 12; wy < y + building.h - 10; wy += 22) {
          for (let wx = x + 10; wx < x + building.w - 8; wx += 19) {
            ctx.fillStyle =
              Math.random() > 0.08 ? "#55caff" : "#26384a";

            ctx.fillRect(wx, wy, 9, 11);
          }
        }
      }

      ctx.fillStyle = "#5bd9ff";
      ctx.fillRect(x + 5, y - 4, building.w - 10, 3);
    });
  }

  function drawRoad() {
    const roadY = height / 2 - 55;

    ctx.fillStyle = "#202b37";
    ctx.fillRect(0, roadY, width, 110);

    ctx.fillStyle = "#52606b";
    ctx.fillRect(0, roadY, width, 3);
    ctx.fillRect(0, roadY + 107, width, 3);

    ctx.setLineDash([30, 25]);
    ctx.strokeStyle = "#f5d66b";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    ctx.setLineDash([]);
  }

  function drawCars() {
    traffic += 1;

    for (let i = 0; i < 5; i++) {
      const x = ((i * 170 + traffic * 0.5) % (width + 100)) - 50;
      const y = height / 2 - 38;

      drawCar(x, y, i % 2 === 0 ? "#16b9ff" : "#e9b34b");
      drawCar(width - x, y + 75, "#df5268");
    }
  }

  function drawCar(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 48, 22);

    ctx.fillStyle = "#101b2c";
    ctx.fillRect(x + 9, y + 3, 25, 8);

    ctx.fillStyle = "#080b12";
    ctx.fillRect(x + 7, y + 19, 9, 5);
    ctx.fillRect(x + 34, y + 19, 9, 5);
  }

  function drawStreetlights() {
    for (let x = 40; x < width; x += 140) {
      const y = height / 2 - 65;

      ctx.strokeStyle = "#8aacc1";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 40);
      ctx.lineTo(x + 15, y - 40);
      ctx.stroke();

      const glow = ctx.createRadialGradient(
        x + 15, y - 40, 2,
        x + 15, y - 40, 35
      );

      glow.addColorStop(0, "#ffeaa077");
      glow.addColorStop(1, "#ffeaa000");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x + 15, y - 40, 35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPedestrians() {
    for (let i = 0; i < 9; i++) {
      const x = (i * 95 + 30) % Math.max(width, 1);
      const y = height / 2 + (i % 2 === 0 ? -75 : 75);

      ctx.fillStyle = "#f0c69c";
      ctx.beginPath();
      ctx.arc(x, y - 8, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#31b8ec";
      ctx.fillRect(x - 4, y - 3, 8, 15);

      ctx.strokeStyle = "#b6c9d8";
      ctx.beginPath();
      ctx.moveTo(x, y + 12);
      ctx.lineTo(x - 4, y + 20);
      ctx.moveTo(x, y + 12);
      ctx.lineTo(x + 4, y + 20);
      ctx.stroke();
    }
  }

  function drawPlayer() {
    const x = width / 2;
    const y = height / 2 + 25;

    ctx.fillStyle = "#51d6ff";
    ctx.beginPath();
    ctx.arc(x, y - 17, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#087eae";
    ctx.fillRect(x - 8, y - 8, 16, 24);

    ctx.strokeStyle = "#a9edff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x - 5, y + 16);
    ctx.lineTo(x - 9, y + 27);

    ctx.moveTo(x + 5, y + 16);
    ctx.lineTo(x + 9, y + 27);

    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";
    ctx.fillText("YOU", x, y - 34);
  }

  function drawWeather() {
    if (weather === "Rainy" || weather === "Stormy") {
      ctx.strokeStyle = "#9ccfff88";
      ctx.lineWidth = 1;

      for (let i = 0; i < 70; i++) {
        const x = (i * 37 + traffic * 2) % width;
        const y = (i * 53 + traffic * 5) % height;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 12);
        ctx.stroke();
      }
    }

    if (weather === "Foggy") {
      ctx.fillStyle = "#b9d5e322";
      ctx.fillRect(0, 0, width, height);
    }
  }

  function render() {
    if (!running) return;

    drawBackground();
    drawBuildings();
    drawRoad();
    drawStreetlights();
    drawCars();
    drawPedestrians();
    drawPlayer();
    drawWeather();

    animationFrame = requestAnimationFrame(render);
  }

  function start() {
    if (running) return;

    running = true;
    resize();

    render();

    console.log("NOVA CITY RENDERING STARTED");
  }

  function stop() {
    running = false;

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  }

  function setPlayer(x, y) {
    player.x = x;
    player.y = y;
  }

  function setWeather(value) {
    weather = value;
  }

  window.addEventListener("resize", resize);

  window.NovaCity = {
    start,
    stop,
    setPlayer,
    setWeather
  };

  console.log("NOVA CITY ENGINE INITIALISED");

})();
