const express = require("express");
const { addItem } = require("../controllers/itemController");

const router = express.Router();

router.post("/add", addItem);

module.exports = router;
