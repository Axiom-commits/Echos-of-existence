
"use strict";

// =====================================
// ECHOES OF EXISTENCE
// MAIN GAME CONTROLLER
// =====================================

(() => {

  const $ = id => document.getElementById(id);

  const mainMenu = $("main-menu");
  const worldScreen = $("world-screen");
  const profileScreen = $("profile-screen");

  const startButton = $("start-button");
  const characterButton = $("character-button");
  const backButton = $("back-button");
  const profileBack = $("profile-back");
  const saveName = $("save-name");
  const interactButton = $("interact");

  const player = {
    name: "Explorer",
    health: 100,
    energy: 100,
    credits: 500,
    x: 0,
    y: 0,
    currentNPC: 1
  };

  let gameRunning = false;
  let worldTimer = null;

  // SCREEN MANAGEMENT
  function showScreen(screen) {
    [mainMenu, worldScreen, profileScreen].forEach(item => {
      item.classList.add("hidden");
    });

    screen.classList.remove("hidden");
  }

  // PLAYER PROFILE
  function updatePlayer() {
    $("player-name").textContent = player.name;
    $("health").textContent = player.health;
    $("energy").textContent = player.energy;
    $("credits").textContent = player.credits;
  }

  // CHARACTER PROFILE
  characterButton.addEventListener("click", () => {
    $("name-input").value = player.name;
    showScreen(profileScreen);
  });

  saveName.addEventListener("click", () => {
    const name = $("name-input").value.trim();

    if (!name) {
      alert("Please enter a character name.");
      return;
    }

    player.name = name;
    updatePlayer();

    alert("Character saved successfully!");
    showScreen(mainMenu);
  });

  profileBack.addEventListener("click", () => {
    showScreen(mainMenu);
  });

  // ENTER THE UNIVERSE
  startButton.addEventListener("click", () => {
    enterWorld();
  });

  function enterWorld() {
    gameRunning = true;

    showScreen(worldScreen);

    updatePlayer();

    setMessage(
      "Welcome " + player.name +
      ". You have entered Nova City."
    );

    if (worldTimer) clearInterval(worldTimer);

    worldTimer = setInterval(() => {
      if (!gameRunning) return;

      ExistenceWorld.advanceTime(1);

      if (Math.random() < 0.12) {
        const weather = ExistenceWorld.changeWeather();

        setMessage("Weather changed: " + weather);
      }

      if (Math.random() < 0.08) {
        const events = [
          "A business has opened in Nova City.",
          "Police activity reported nearby.",
          "A mysterious stranger entered the district.",
          "A new technology has been discovered.",
          "Citizens are discussing unusual events."
        ];

        const event =
          events[Math.floor(Math.random() * events.length)];

        ExistenceWorld.createEvent(event);

        setMessage(event);
      }

    }, 10000);
  }

  // RETURN TO MENU
  backButton.addEventListener("click", () => {
    gameRunning = false;

    if (worldTimer) {
      clearInterval(worldTimer);
      worldTimer = null;
    }

    showScreen(mainMenu);
  });

  // WORLD MESSAGE
  function setMessage(message) {
    $("world-message").textContent = message;
  }

  // MOVEMENT
  function move(direction) {
    if (!gameRunning) return;

    const speed = 10;

    switch (direction) {
      case "up":
        player.y += speed;
        break;

      case "down":
        player.y -= speed;
        break;

      case "left":
        player.x -= speed;
        break;

      case "right":
        player.x += speed;
        break;
    }

    player.energy = Math.max(0, player.energy - 1);

    setMessage(
      player.name + " explored Nova City. " +
      "Position: " + player.x + ", " + player.y
    );

    updatePlayer();
  }

  // MOVEMENT BUTTONS
  ["up", "down", "left", "right"].forEach(direction => {
    $(direction).addEventListener("click", () => {
      move(direction);
    });
  });

  // NPC INTERACTION
  interactButton.addEventListener("click", () => {
    if (!gameRunning) return;

    const npcs = ExistenceWorld.world.npcs;

    const npc = npcs.find(
      person => person.id === player.currentNPC
    );

    if (!npc) return;

    const response = ExistenceWorld.interact(npc.id);

    setMessage(npc.name + ": " + response);

    player.currentNPC++;

    if (player.currentNPC > npcs.length) {
      player.currentNPC = 1;
    }
  });

  // INITIALISE GAME
  updatePlayer();
  showScreen(mainMenu);

  console.log("ECHOES OF EXISTENCE INITIALISED");
  console.log("World:", ExistenceWorld.getStatus());

})();

