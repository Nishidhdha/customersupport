const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

const games = new Map();

function calculateWinner(board) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  return null;
}

function isBoardFull(board) {
  return board.every((cell) => cell !== null);
}

function sanitizeGameState(game) {
  return {
    id: game.id,
    board: game.board,
    status: game.status,
    turn: game.turn,
    winner: game.winner,
    createdAt: game.createdAt,
    updatedAt: game.updatedAt,
    players: {
      X: Boolean(game.players.X),
      O: Boolean(game.players.O),
    },
  };
}

function getPlayerByToken(game, token) {
  if (!token) {
    return null;
  }

  if (game.players.X === token) {
    return "X";
  }

  if (game.players.O === token) {
    return "O";
  }

  return null;
}

app.post("/api/games", (req, res) => {
  const id = randomUUID().slice(0, 8);
  const token = randomUUID();

  const game = {
    id,
    board: Array(9).fill(null),
    turn: "X",
    status: "waiting",
    winner: null,
    players: {
      X: token,
      O: null,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  games.set(id, game);

  res.status(201).json({
    game: sanitizeGameState(game),
    player: "X",
    token,
  });
});

app.post("/api/games/:id/join", (req, res) => {
  const game = games.get(req.params.id);

  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  if (game.players.O) {
    return res.status(400).json({ error: "Game already has two players" });
  }

  const token = randomUUID();
  game.players.O = token;
  game.status = "active";
  game.updatedAt = new Date().toISOString();

  res.json({
    game: sanitizeGameState(game),
    player: "O",
    token,
  });
});

app.get("/api/games/:id", (req, res) => {
  const game = games.get(req.params.id);

  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const player = getPlayerByToken(game, req.query.token);

  res.json({
    game: sanitizeGameState(game),
    player,
  });
});

app.post("/api/games/:id/move", (req, res) => {
  const { token, index } = req.body;
  const game = games.get(req.params.id);

  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const player = getPlayerByToken(game, token);

  if (!player) {
    return res.status(401).json({ error: "Invalid player token" });
  }

  if (game.status !== "active") {
    return res.status(400).json({ error: "Game is not active" });
  }

  if (game.turn !== player) {
    return res.status(400).json({ error: "It is not your turn" });
  }

  if (!Number.isInteger(index) || index < 0 || index > 8) {
    return res.status(400).json({ error: "Move index must be between 0 and 8" });
  }

  if (game.board[index]) {
    return res.status(400).json({ error: "Cell is already occupied" });
  }

  game.board[index] = player;
  game.updatedAt = new Date().toISOString();

  const winner = calculateWinner(game.board);

  if (winner) {
    game.status = "finished";
    game.winner = winner;
  } else if (isBoardFull(game.board)) {
    game.status = "finished";
    game.winner = "draw";
  } else {
    game.turn = game.turn === "X" ? "O" : "X";
  }

  res.json({
    game: sanitizeGameState(game),
    player,
  });
});

app.post("/api/games/:id/reset", (req, res) => {
  const { token } = req.body;
  const game = games.get(req.params.id);

  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const player = getPlayerByToken(game, token);
  if (!player) {
    return res.status(401).json({ error: "Invalid player token" });
  }

  game.board = Array(9).fill(null);
  game.turn = "X";
  game.status = game.players.X && game.players.O ? "active" : "waiting";
  game.winner = null;
  game.updatedAt = new Date().toISOString();

  res.json({
    game: sanitizeGameState(game),
    player,
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tic-Tac-Toe server running on port ${PORT}`);
});
