const express = require("express");
const cors = require("cors");

const simulationRoutes = require("./routes/simulationRoutes");

const app = express();
app.use(express.json());
app.use(cors());

app.use("/simulation", simulationRoutes);

app.get("/", (req, res) => {
  res.send("MindArmor Simulation Engine Running");
});

const PORT = 3000;
app.listen(PORT, () => console.log("MindArmor running on port " + PORT));
