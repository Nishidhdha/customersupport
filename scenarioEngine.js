const fs = require("fs");

function getRandomScenario(role) {
  const scenarios = JSON.parse(fs.readFileSync("./data/scenarios.json"));
  const filtered = scenarios.filter(s => s.role === role);
  return filtered[Math.floor(Math.random() * filtered.length)];
}

module.exports = { getRandomScenario };
