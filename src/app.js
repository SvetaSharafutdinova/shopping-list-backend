import express from "express";
import shoppingListRoutes from "./routes/shoppingListRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import cors from "cors";
import dotenv from "dotenv";
import connectMongo from "./config/mongo.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/shoppingList", shoppingListRoutes);
app.use("/member", memberRoutes);
app.use("/item", itemRoutes);




app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

const PORT = process.env.PORT || 4000;

async function start() {
  await connectMongo(process.env.MONGO_URI);

  app.listen(PORT, () => {
    console.log(`Shopping List backend listening on http://localhost:${PORT}`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
