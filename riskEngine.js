const fs = require("fs");

function updateUserRisk(userId, change) {
  const users = JSON.parse(fs.readFileSync("./data/users.json"));
  const user = users.find(u => u.id === userId);
  user.riskScore = Math.max(0, Math.min(100, user.riskScore - change));
  fs.writeFileSync("./data/users.json", JSON.stringify(users, null, 2));
  return user.riskScore;
}

module.exports = { updateUserRisk };
