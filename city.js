
(() => {
  "use strict";

  const worldScreen = document.getElementById("world-screen");
console.log("NOVA CITY ENGINE STARTED");
  if (!worldScreen) return;

  const canvas = document.createElement("canvas");
  canvas.id = "nova-city-canvas";

  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "1",
    pointerEvents: "none"
  });

  worldScreen.prepend(canvas);

  const ctx = canvas.getContext("2d");

  const player = {
    x: 0,
    y: 0,
    speed: 1,
    direction: 0
  };

  let width = 0;
  let height = 0;
  let animation = 0;
  let lastTime = 0;

  const buildings = [];

  for (let i = 0; i < 24; i++) {
    buildings.push({
      side: i % 2 === 0 ? -1 : 1,
      distance: Math.floor(i / 2),
      height: 90 + Math.random() * 230,
      width: 55 + Math.random() * 65,
      color: ["#102b49", "#14243e", "#183b55"][i % 3],
      lights: Math.floor(5 + Math.random() * 10)
    });
  }

  const vehicles = [
    { x: -0.45, speed: 0.025, color: "#13cfff" },
    { x: 0.4, speed: -0.018, color: "#ffb52e" },
    { x: -0.2, speed: 0.035, color: "#ff4f75" }
  ];

  const npcs = [
    { x: -0.13, y: 0.72, color: "#36d9ff" },
    { x: 0.16, y: 0.78, color: "#ffbd52" },
    { x: 0.28, y: 0.66, color: "#bd85ff" },
    { x: -0.3, y: 0.83, color: "#55ffac" }
  ];

  function resize() {
    const rect = worldScreen.getBoundingClientRect();
    width = rect.width;
    height = rect.height;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function rectangle(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function drawSky() {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#07162f");
    sky.addColorStop(0.55, "#145078");
    sky.addColorStop(1, "#172d43");

    rectangle(0, 0, width, height, sky);

    ctx.fillStyle = "#d5f5ff";
    ctx.beginPath();
    ctx.arc(width * 0.78, height * 0.15, 24, 0, Math.PI * 2);
    ctx.fill();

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

  function drawBuildings() {
    buildings.forEach((b) => {
      const depth = 1 + b.distance * 0.5;
      const scale = 1 / depth;

      const x = width / 2 +
        b.side * (width * 0.22 + b.distance * width * 0.11);

      const w = b.width * scale * 2;
      const h = b.height * scale * 1.8;
      const y = height * 0.52 - h;

      rectangle(x - w / 2, y, w, h, b.color);

      rectangle(
        x - w / 2,
        y,
        5 * scale,
        h,
        "#24638a"
      );

      for (let row = 0; row < b.lights; row++) {
        for (let col = 0; col < 3; col++) {
          const wx = x - w / 2 + 10 * scale + col * 14 * scale;
          const wy = y + 12 * scale + row * 18 * scale;

          if (wy < height * 0.53) {
            rectangle(
              wx,
              wy,
              Math.max(2, 5 * scale),
              Math.max(3, 7 * scale),
              Math.random() > 0.15 ? "#4edfff" : "#f6d77b"
            );
          }
        }
      }
    });
  }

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

    ctx.strokeStyle = "#6b8293";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(width * 0.42, horizon);
    ctx.lineTo(-width * 0.05, height);
    ctx.moveTo(width * 0.58, horizon);
    ctx.lineTo(width * 1.05, height);
    ctx.stroke();

    ctx.strokeStyle = "#f8d77c";
    ctx.lineWidth = 3;
    ctx.setLineDash([20, 25]);

    ctx.beginPath();
    ctx.moveTo(width / 2, horizon);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    ctx.setLineDash([]);
  }

  function drawVehicle(vehicle, time) {
    const x = width / 2 + vehicle.x * width;
    const y = height * 0.72 + Math.sin(time / 400) * 3;
    const scale = 0.65 + (y / height) * 0.6;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    rectangle(-22, -9, 44, 17, vehicle.color);
    rectangle(-13, -17, 26, 10, "#182d43");
    rectangle(-10, -15, 20, 7, "#64cfff");

    rectangle(-17, 6, 8, 5, "#05080e");
    rectangle(10, 6, 8, 5, "#05080e");

    ctx.restore();
  }

  function drawNPC(npc, time) {
    const x = width / 2 + (npc.x + player.x * 0.04) * width;
    const y = height * npc.y + Math.sin(time / 300 + npc.x) * 2;

    ctx.fillStyle = npc.color;
    ctx.beginPath();
    ctx.arc(x, y - 13, 5, 0, Math.PI * 2);
    ctx.fill();

    rectangle(x - 5, y - 7, 10, 19, npc.color);
    rectangle(x - 8, y + 10, 5, 12, "#111c2b");
    rectangle(x + 3, y + 10, 5, 12, "#111c2b");
  }

  function drawPlayer() {
    const x = width / 2 + player.x * 65;
    const y = height * 0.85;

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(x, y + 24, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e9faff";
    ctx.beginPath();
    ctx.arc(x, y - 19, 9, 0, Math.PI * 2);
    ctx.fill();

    rectangle(x - 9, y - 10, 18, 25, "#087fbd");
    rectangle(x - 11, y + 14, 8, 18, "#101b35");
    rectangle(x + 3, y + 14, 8, 18, "#101b35");

    ctx.fillStyle = "#65eaff";
    ctx.fillRect(x - 12, y - 10, 24, 2);
  }

  function drawCity(time) {
    drawSky();
    drawBuildings();
    drawRoad();

    vehicles.forEach(v => {
      v.x += v.speed;
      if (v.x > 0.55) v.x = -0.55;
      if (v.x < -0.55) v.x = 0.55;
      drawVehicle(v, time);
    });

    npcs.forEach(npc => drawNPC(npc, time));
    drawPlayer();

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(10, 10, 175, 29);

    ctx.fillStyle = "#60e4ff";
    ctx.font = "bold 12px Arial";
    ctx.fillText("NOVA CITY | DISTRICT 01", 18, 29);
  }

  function move(direction) {
    if (direction === "left") player.x -= 0.12;
    if (direction === "right") player.x += 0.12;
    if (direction === "up") player.y += 0.1;
    if (direction === "down") player.y -= 0.1;

    player.x = Math.max(-3, Math.min(3, player.x));
    player.y = Math.max(-2, Math.min(2, player.y));
  }

  ["up", "down", "left", "right"].forEach(direction => {
    const button = document.getElementById(direction);
    if (button) {
      button.addEventListener("click", () => move(direction));
    }
  });

  window.addEventListener("keydown", event => {
    const keys = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right"
    };

    if (keys[event.key]) move(keys[event.key]);
  });

  function animate(time) {
    if (time - lastTime > 30) {
      drawCity(time);
      lastTime = time;
    }
    animation = requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);

const observer = new MutationObserver(() => {
  if (worldScreen.classList.contains("active")) {
    requestAnimationFrame(resize);
  }
});

observer.observe(worldScreen, {
  attributes: true,
  attributeFilter: ["class"]
});

resize();
animation = requestAnimationFrame(animate);

  window.ExistenceCity = {
    move,
    player,
    stop: () => cancelAnimationFrame(animation)
  };

})();

