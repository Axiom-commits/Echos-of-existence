
"use strict";

// =====================================
// ECHOES OF EXISTENCE
// WORLD SIMULATION ENGINE
// =====================================

const ExistenceWorld = (() => {

  const world = {
    name: "EXISTENCE",
    region: "NOVA CITY",
    time: 8,
    day: 1,
    weather: "Clear",
    population: 50,
    events: [],
    memories: [],
    npcs: []
  };

  // NPC PERSONALITIES
  const personalities = [
    "Friendly",
    "Aggressive",
    "Intelligent",
    "Mysterious",
    "Greedy",
    "Honest",
    "Curious"
  ];

  // CREATE NPCs
  function createNPC(id, name, job) {
    return {
      id,
      name,
      job,
      personality:
        personalities[
          Math.floor(Math.random() * personalities.length)
        ],
      mood: "Neutral",
      money: 100 + Math.floor(Math.random() * 900),
      memories: [],
      relationship: 0,
      alive: true
    };
  }

  // INITIAL POPULATION
  function initializePopulation() {
    const people = [
      ["Daniel", "Shopkeeper"],
      ["Sarah", "Scientist"],
      ["Michael", "Police Officer"],
      ["Sophia", "Doctor"],
      ["James", "Engineer"],
      ["Emily", "Artist"],
      ["David", "Business Owner"],
      ["Grace", "Teacher"],
      ["Alex", "Mechanic"],
      ["Victoria", "Journalist"]
    ];

    people.forEach((person, index) => {
      world.npcs.push(
        createNPC(index + 1, person[0], person[1])
      );
    });
  }

  // WORLD MEMORY
  function remember(event) {
    const memory = {
      event,
      day: world.day,
      time: world.time
    };

    world.memories.push(memory);

    if (world.memories.length > 100) {
      world.memories.shift();
    }

    return memory;
  }

  // NPC MEMORY
  function npcRemember(id, event) {
    const npc = world.npcs.find(person => person.id === id);

    if (!npc) return false;

    npc.memories.push({
      event,
      day: world.day
    });

    if (npc.memories.length > 30) {
      npc.memories.shift();
    }

    return true;
  }

  // WORLD CLOCK
  function advanceTime(hours = 1) {
    world.time += hours;

    while (world.time >= 24) {
      world.time -= 24;
      world.day++;
    }

    return getTime();
  }

  function getTime() {
    const hour = String(world.time).padStart(2, "0");

    return `${hour}:00`;
  }

  // WEATHER SYSTEM
  function changeWeather() {
    const weatherTypes = [
      "Clear",
      "Cloudy",
      "Rainy",
      "Stormy",
      "Foggy"
    ];

    world.weather =
      weatherTypes[
        Math.floor(Math.random() * weatherTypes.length)
      ];

    return world.weather;
  }

  // WORLD EVENTS
  function createEvent(description) {
    const event = {
      description,
      day: world.day,
      time: getTime()
    };

    world.events.push(event);

    remember(description);

    if (world.events.length > 50) {
      world.events.shift();
    }

    return event;
  }

  // NPC INTERACTION
  function interact(id) {
    const npc = world.npcs.find(person => person.id === id);

    if (!npc || !npc.alive) {
      return "This person is unavailable.";
    }

    npc.mood = "Engaged";

    npcRemember(
      id,
      "The player interacted with " + npc.name
    );

    return npc.name + " is ready to talk.";
  }

  // WORLD INFORMATION
  function getStatus() {
    return {
      name: world.name,
      region: world.region,
      day: world.day,
      time: getTime(),
      weather: world.weather,
      population: world.population,
      npcs: world.npcs.length,
      events: world.events.length
    };
  }

  initializePopulation();

  return {
    world,
    createNPC,
    remember,
    npcRemember,
    advanceTime,
    getTime,
    changeWeather,
    createEvent,
    interact,
    getStatus
  };

})();

// Make engine accessible to game.js
window.ExistenceWorld = ExistenceWorld;

