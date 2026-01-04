import express from "express";
import cors from "cors";

import shoppingListRoutes from "./routes/shoppingListRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/shoppingList", shoppingListRoutes);
app.use("/member", memberRoutes);
app.use("/item", itemRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

export default app;
