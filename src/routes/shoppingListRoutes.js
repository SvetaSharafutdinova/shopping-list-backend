const express = require("express");
const {
  createShoppingList,
  getShoppingList
} = require("../controllers/shoppingListController");

const router = express.Router();

router.post("/create", createShoppingList);
router.get("/get", getShoppingList);

module.exports = router;
