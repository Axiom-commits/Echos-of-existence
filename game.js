
"use strict";

document.addEventListener("DOMContentLoaded", function () {

  console.log("ECHOES GAME STARTING...");

  // =====================================
  // ELEMENT CONNECTIONS
  // =====================================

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

  const required = [
    mainMenu,
    worldScreen,
    profileScreen,
    startButton,
    characterButton,
    backButton,
    profileBack,
    saveName,
    interactButton
  ];

  if (required.some(element => !element)) {
    console.error("GAME ERROR: Required HTML element is missing.");
    return;
  }

  // =====================================
  // PLAYER DATA
  // =====================================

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

  // =====================================
  // SCREEN MANAGEMENT
  // =====================================

  function showScreen(screen) {

    mainMenu.classList.add("hidden");
    worldScreen.classList.add("hidden");
    profileScreen.classList.add("hidden");

    screen.classList.remove("hidden");

  }

  // =====================================
  // PLAYER INFORMATION
  // =====================================

  function updatePlayer() {

    $("player-name").textContent = player.name;
    $("health").textContent = player.health;
    $("energy").textContent = player.energy;
    $("credits").textContent = player.credits;

  }

  function setMessage(message) {

    $("world-message").textContent = message;

  }

  // =====================================
  // CHARACTER PROFILE
  // =====================================

  characterButton.addEventListener("click", function () {

    $("name-input").value = player.name;

    showScreen(profileScreen);

    console.log("CHARACTER PROFILE OPENED");

  });

  saveName.addEventListener("click", function () {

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

  profileBack.addEventListener("click", function () {

    showScreen(mainMenu);

  });

  // =====================================
  // ENTER NOVA CITY
  // =====================================

  startButton.addEventListener("click", enterWorld);

  function enterWorld() {

    console.log("ENTERING NOVA CITY...");

    gameRunning = true;

    showScreen(worldScreen);

    updatePlayer();

    setMessage(
      "Welcome " + player.name +
      ". You have entered Nova City."
    );

    // Start city renderer safely

    if (window.NovaCity) {

      try {

        window.NovaCity.start(worldScreen);

        window.NovaCity.setPlayer(
          player.x,
          player.y
        );

      } catch (error) {

        console.error("CITY RENDER ERROR:", error);

        setMessage("City rendering error. Check city.js.");

      }

    } else {

      console.error("NovaCity is not loaded.");

      setMessage("City engine unavailable. Check city.js.");

    }

    // Start world simulation

    if (worldTimer) {
      clearInterval(worldTimer);
    }

    worldTimer = setInterval(function () {

      if (!gameRunning) return;

      const world = window.ExistenceWorld;

      if (!world) return;

      world.advanceTime(1);

      if (Math.random() < 0.12) {

        const weather = world.changeWeather();

        if (window.NovaCity) {
          window.NovaCity.setWeather(weather);
        }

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

        world.createEvent(event);

        setMessage(event);

      }

    }, 10000);

  }

  // =====================================
  // RETURN TO MENU
  // =====================================

  backButton.addEventListener("click", function () {

    gameRunning = false;

    if (worldTimer) {

      clearInterval(worldTimer);

      worldTimer = null;

    }

    if (window.NovaCity) {

      window.NovaCity.stop();

    }

    showScreen(mainMenu);

  });

  // =====================================
  // PLAYER MOVEMENT
  // =====================================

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

    player.energy = Math.max(
      0,
      player.energy - 1
    );

    if (window.NovaCity) {

      window.NovaCity.setPlayer(
        player.x,
        player.y
      );

    }

    setMessage(
      player.name +
      " explored Nova City. Position: " +
      player.x + ", " + player.y
    );

    updatePlayer();

  }

  // =====================================
  // MOVEMENT BUTTON CONNECTIONS
  // =====================================

  ["up", "down", "left", "right"].forEach(function (direction) {

    const button = $(direction);

    if (button) {

      button.addEventListener("click", function () {

        move(direction);

      });

    }

  });

  // =====================================
  // NPC INTERACTION
  // =====================================

  interactButton.addEventListener("click", function () {

    if (!gameRunning) return;

    const world = window.ExistenceWorld;

    if (!world) return;

    const npcs = world.world.npcs;

    const npc = npcs.find(function (person) {

      return person.id === player.currentNPC;

    });

    if (!npc) return;

    const response = world.interact(npc.id);

    setMessage(npc.name + ": " + response);

    player.currentNPC++;

    if (player.currentNPC > npcs.length) {

      player.currentNPC = 1;

    }

  });

  // =====================================
  // KEYBOARD MOVEMENT
  // =====================================

  document.addEventListener("keydown", function (event) {

    if (!gameRunning) return;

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

    const direction = keys[event.key];

    if (direction) {

      event.preventDefault();

      move(direction);

    }

  });

  // =====================================
  // INITIALISE GAME
  // =====================================

  updatePlayer();

  showScreen(mainMenu);

  console.log("ECHOES OF EXISTENCE READY");
  console.log("START BUTTON CONNECTED");
  console.log("CHARACTER BUTTON CONNECTED");

});
