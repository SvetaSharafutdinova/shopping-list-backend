const express = require("express");
const cors = require("cors");
const { profileMiddleware } = require("./utils/auth");
const shoppingListRoutes = require("./routes/shoppingListRoutes");
const itemRoutes = require("./routes/itemRoutes");
const membershipRoutes = require("./routes/membershipRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(profileMiddleware);

app.use("/shoppingList", shoppingListRoutes);
app.use("/item", itemRoutes);
app.use("/membership", membershipRoutes);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Shopping List backend listening on http://localhost:${PORT}`);
});
