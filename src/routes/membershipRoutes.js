const express = require("express");
const { addMember } = require("../controllers/membershipController");

const router = express.Router();

router.post("/addMember", addMember);

module.exports = router;
