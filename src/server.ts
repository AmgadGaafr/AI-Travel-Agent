import "dotenv/config";
import express from "express";
import cors from "cors";
import { runAgent } from "./agent/agent.js";

const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/agent", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Le message est obligatoire",
      });
    }

    const response = await runAgent(message);

    return res.json({
      response,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Une erreur est survenue avec l'agent",
    });
  }
});

app.listen(3001, () => {
  console.log("🚀 API Agent démarrée sur http://localhost:3001");
});