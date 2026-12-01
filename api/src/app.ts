import cors from "cors";
import express from "express";

export const app = express();

app.use(cors({ origin: process.env.WEB_URL }));
app.use(express.json());

app.get("/saude", (_req, res) => {
  res.json({ status: "ok" });
});
