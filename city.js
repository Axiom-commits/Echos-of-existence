
"use strict";

(() => {

  console.log("NOVA CITY ENGINE INITIALISING");

  const worldScreen = document.getElementById("world-screen");

  if (!worldScreen) {
    console.error("NOVA CITY ERROR: World screen missing.");
    return;
  }

  // =====================================
  // CANVAS
  // =====================================

  const canvas = document.createElement("canvas");
  canvas.id = "nova-city-canvas";

  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "0",
    pointerEvents: "none",
    display: "block"
  });

  worldScreen.prepend(canvas);

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    console.error("Canvas context unavailable.");
    return;
  }

  // =====================================
  // ENGINE STATE
  // =====================================

  let width = 0;
  let height = 0;

  let running = false;
  let animation = null;
  let lastTime = 0;

  let weather = "Clear";

  const player = {
    x: 0,
    y: 0
  };

  // =====================================
  // BUILDINGS
  // =====================================

  const buildings = [];

  const buildingColors = [
    "#102b49",
    "#14243e",
    "#183b55",
    "#193653",
    "#214664",
    "#172d47"
  ];

  function createBuildings() {

    buildings.length = 0;

    for (let i = 0; i < 30; i++) {

      buildings.push({

        side: i % 2 === 0 ? -1 : 1,

        distance: Math.floor(i / 2),

        height: 100 + Math.random() * 220,

        width: 60 + Math.random() * 70,

        color: buildingColors[
          Math.floor(Math.random() * buildingColors.length)
        ],

        lights: Math.floor(5 + Math.random() * 10)

      });

    }

  }

  // =====================================
  // VEHICLES
  // =====================================

  const vehicles = [

    { x: -0.45, speed: 0.025, color: "#13cfff" },

    { x: 0.4, speed: -0.018, color: "#ffb52e" },

    { x: -0.2, speed: 0.035, color: "#ff4f75" },

    { x: 0.1, speed: -0.022, color: "#55ffac" }

  ];

  // =====================================
  // PEDESTRIANS
  // =====================================

  const npcs = [

    { x: -0.13, y: 0.72, color: "#36d9ff" },

    { x: 0.16, y: 0.78, color: "#ffbd52" },

    { x: 0.28, y: 0.66, color: "#bd85ff" },

    { x: -0.3, y: 0.83, color: "#55ffac" },

    { x: 0.38, y: 0.75, color: "#ff6585" }

  ];

  // =====================================
  // RESIZE
  // =====================================

  function resize() {

    const rect = worldScreen.getBoundingClientRect();

    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);

    const ratio = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);

    ctx.setTransform(
      ratio,
      0,
      0,
      ratio,
      0,
      0
    );

    createBuildings();

  }

  // =====================================
  // DRAWING HELPERS
  // =====================================

  function rectangle(x, y, w, h, color) {

    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);

  }

  // =====================================
  // SKY
  // =====================================

  function drawSky() {

    const sky = ctx.createLinearGradient(
      0, 0, 0, height
    );

    sky.addColorStop(0, "#07162f");
    sky.addColorStop(0.55, "#145078");
    sky.addColorStop(1, "#172d43");

    rectangle(0, 0, width, height, sky);

    // Moon

    ctx.fillStyle = "#d5f5ff";

    ctx.beginPath();

    ctx.arc(
      width * 0.78,
      height * 0.15,
      24,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Stars

    for (let i = 0; i < 45; i++) {

      ctx.fillStyle = "rgba(255,255,255,0.65)";

      ctx.fillRect(
        (i * 97) % width,
        (i * 43) % (height * 0.35),
        2,
        2
      );

    }

  }

  // =====================================
  // BUILDINGS
  // =====================================

  function drawBuildings() {

    buildings.forEach(b => {

      const depth = 1 + b.distance * 0.5;

      const scale = 1 / depth;

      const cameraShift = player.x * 0.8;

      const x = width / 2 +
        b.side * (
          width * 0.22 +
          b.distance * width * 0.11
        ) - cameraShift;

      const w = b.width * scale * 2;

      const h = b.height * scale * 1.8;

      const y = height * 0.52 - h;

      rectangle(
        x - w / 2,
        y,
        w,
        h,
        b.color
      );

      rectangle(
        x - w / 2,
        y,
        5 * scale,
        h,
        "#24638a"
      );

      // Windows

      for (let row = 0; row < b.lights; row++) {

        for (let col = 0; col < 3; col++) {

          const wx =
            x - w / 2 +
            10 * scale +
            col * 14 * scale;

          const wy =
            y +
            12 * scale +
            row * 18 * scale;

          if (wy < height * 0.53) {

            rectangle(
              wx,
              wy,
              Math.max(2, 5 * scale),
              Math.max(3, 7 * scale),
              (row + col) % 3 === 0
                ? "#f6d77b"
                : "#4edfff"
            );

          }

        }

      }

    });

  }

  // =====================================
  // ROAD
  // =====================================

  function drawRoad() {

    const horizon = height * 0.52;

    ctx.fillStyle = "#263442";

    ctx.beginPath();

    ctx.moveTo(width * 0.42, horizon);
    ctx.lineTo(width * 0.58, horizon);
    ctx.lineTo(width * 1.05, height);
    ctx.lineTo(-width * 0.05, height);

    ctx.closePath();
    ctx.fill();

    // Road edges

    ctx.strokeStyle = "#6b8293";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(width * 0.42, horizon);
    ctx.lineTo(-width * 0.05, height);

    ctx.moveTo(width * 0.58, horizon);
    ctx.lineTo(width * 1.05, height);

    ctx.stroke();

    // Road markings

    ctx.strokeStyle = "#f8d77c";
    ctx.lineWidth = 3;

    ctx.setLineDash([20, 25]);

    ctx.beginPath();

    ctx.moveTo(width / 2, horizon);
    ctx.lineTo(width / 2, height);

    ctx.stroke();

    ctx.setLineDash([]);

  }

  // =====================================
  // STREETLIGHTS
  // =====================================

  function drawStreetlights() {

    for (let x = 30; x < width; x += 130) {

      const y = height * 0.52 - 10;

      ctx.strokeStyle = "#a4c8dd";
      ctx.lineWidth = 3;

      ctx.beginPath();

      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 45);
      ctx.lineTo(x + 15, y - 45);

      ctx.stroke();

      const glow = ctx.createRadialGradient(
        x + 15,
        y - 45,
        2,
        x + 15,
        y - 45,
        38
      );

      glow.addColorStop(0, "#ffeaa088");
      glow.addColorStop(1, "#ffeaa000");

      ctx.fillStyle = glow;

      ctx.beginPath();

      ctx.arc(
        x + 15,
        y - 45,
        38,
        0,
        Math.PI * 2
      );

      ctx.fill();

    }

  }

  // =====================================
  // VEHICLE DRAWING
  // =====================================

  function drawVehicle(vehicle, time) {

    const x = width / 2 + vehicle.x * width;

    const y = height * 0.72 +
      Math.sin(time / 400) * 3;

    const scale = 0.65 + (y / height) * 0.6;

    ctx.save();

    ctx.translate(x, y);
    ctx.scale(scale, scale);

    rectangle(
      -22, -9, 44, 17,
      vehicle.color
    );

    rectangle(
      -13, -17, 26, 10,
      "#182d43"
    );

    rectangle(
      -10, -15, 20, 7,
      "#64cfff"
    );

    rectangle(
      -17, 6, 8, 5,
      "#05080e"
    );

    rectangle(
      10, 6, 8, 5,
      "#05080e"
    );

    ctx.restore();

  }

  // =====================================
  // PEDESTRIAN DRAWING
  // =====================================

  function drawNPC(npc, time) {

    const x = width / 2 +
      (npc.x + player.x * 0.002) * width;

    const y = height * npc.y +
      Math.sin(time / 300 + npc.x) * 2;

    ctx.fillStyle = npc.color;

    ctx.beginPath();

    ctx.arc(
      x,
      y - 13,
      5,
      0,
      Math.PI * 2
    );

    ctx.fill();

    rectangle(
      x - 5, y - 7, 10, 19,
      npc.color
    );

    rectangle(
      x - 8, y + 10, 5, 12,
      "#111c2b"
    );

    rectangle(
      x + 3, y + 10, 5, 12,
      "#111c2b"
    );

  }

  // =====================================
  // PLAYER
  // =====================================

  function drawPlayer() {

    const x = width / 2;
    const y = height * 0.85;

    // Shadow

    ctx.fillStyle = "rgba(0,0,0,0.35)";

    ctx.beginPath();

    ctx.ellipse(
      x,
      y + 24,
      18,
      6,
      0,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Head

    ctx.fillStyle = "#e9faff";

    ctx.beginPath();

    ctx.arc(
      x,
      y - 19,
      9,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Body

    rectangle(
      x - 9,
      y - 10,
      18,
      25,
      "#087fbd"
    );

    // Legs

    rectangle(
      x - 11,
      y + 14,
      8,
      18,
      "#101b35"
    );

    rectangle(
      x + 3,
      y + 14,
      8,
      18,
      "#101b35"
    );

    // Name

    ctx.fillStyle = "#65eaff";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
      "EXPLORER",
      x,
      y - 35
    );

  }

  // =====================================
  // WEATHER
  // =====================================

  function drawWeather() {

    if (
      weather === "Rainy" ||
      weather === "Stormy"
    ) {

      ctx.strokeStyle = "#9ccfff88";
      ctx.lineWidth = 1;

      for (let i = 0; i < 70; i++) {

        const x = (i * 37) % width;
        const y = (i * 53) % height;

        ctx.beginPath();

        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 12);

        ctx.stroke();

      }

    }

    if (weather === "Foggy") {

      ctx.fillStyle = "#b9d5e344";

      ctx.fillRect(
        0,
        0,
        width,
        height
      );

    }

    if (weather === "Cloudy") {

      ctx.fillStyle = "#172b4377";

      ctx.fillRect(
        0,
        0,
        width,
        height
      );

    }

  }

  // =====================================
  // CITY INFORMATION
  // =====================================

  function drawCityLabel() {

    ctx.fillStyle = "rgba(0,0,0,0.65)";

    ctx.fillRect(
      10,
      10,
      185,
      30
    );

    ctx.fillStyle = "#60e4ff";

    ctx.font = "bold 12px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
      "NOVA CITY | DISTRICT 01",
      18,
      29
    );

  }

  // =====================================
  // MAIN RENDER
  // =====================================

  let trafficTime = 0;

  function drawCity(time) {

    drawSky();

    drawBuildings();

    drawRoad();

    drawStreetlights();

    trafficTime += 1;

    vehicles.forEach(vehicle => {

      vehicle.x += vehicle.speed;

      if (vehicle.x > 0.55) {
        vehicle.x = -0.55;
      }

      if (vehicle.x < -0.55) {
        vehicle.x = 0.55;
      }

      drawVehicle(vehicle, time);

    });

    npcs.forEach(npc => {
      drawNPC(npc, time);
    });

    drawPlayer();

    drawWeather();

    drawCityLabel();

  }

  // =====================================
  // ANIMATION LOOP
  // =====================================

  function animate(time) {

    if (!running) return;

    if (time - lastTime > 30) {

      drawCity(time);

      lastTime = time;

    }

    animation = requestAnimationFrame(animate);

  }

  // =====================================
  // START CITY
  // =====================================

  function start() {

    if (running) return;

    resize();

    running = true;

    lastTime = 0;

    animation = requestAnimationFrame(animate);

    console.log("NOVA CITY RENDERING STARTED");

  }

  // =====================================
  // STOP CITY
  // =====================================

  function stop() {

    running = false;

    if (animation !== null) {

      cancelAnimationFrame(animation);

      animation = null;

    }

    console.log("NOVA CITY STOPPED");

  }

  // =====================================
  // PLAYER POSITION
  // =====================================

  function setPlayer(x, y) {

    player.x = x;
    player.y = y;

  }

  // =====================================
  // WEATHER CONTROL
  // =====================================

  function setWeather(value) {

    weather = value;

  }

  // =====================================
  // RESIZE LISTENER
  // =====================================

  window.addEventListener("resize", () => {

    if (running) {
      resize();
    }

  });

  // =====================================
  // EXPOSE ENGINE TO GAME.JS
  // =====================================

  window.NovaCity = {

    start,
    stop,
    setPlayer,
    setWeather

  };

  console.log("NOVA CITY ENGINE READY");

})();
