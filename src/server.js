import dotenv from "dotenv";
import app from "./app.js";
import connectMongo from "./config/mongo.js";

dotenv.config();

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
