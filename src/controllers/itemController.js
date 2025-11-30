const { addError } = require("../utils/errorMap");
const { checkProfile } = require("../utils/auth");

function addItem(req, res) {
  const dtoIn = req.body;
  const uuAppErrorMap = {};

  if (!dtoIn.listId || typeof dtoIn.listId !== "string") {
    addError(
      uuAppErrorMap,
      "item/add/invalidListId",
      "error",
      "listId is required and must be string"
    );
  }

  if (!dtoIn.name || typeof dtoIn.name !== "string") {
    addError(
      uuAppErrorMap,
      "item/add/invalidName",
      "error",
      "name is required and must be string"
    );
  }

  if (dtoIn.quantity && typeof dtoIn.quantity !== "string") {
    addError(
      uuAppErrorMap,
      "item/add/invalidQuantity",
      "warning",
      "quantity should be a string",
      { givenType: typeof dtoIn.quantity }
    );
  }

  if (
    !checkProfile(req, ["Owner", "Member"], uuAppErrorMap, "item/add/authFailed")
  ) {
    return res.status(403).json({ uuAppErrorMap });
  }

  const dtoOut = {
    awid: "shopping-list-app-awid-001",
    id: "item-0003",
    listId: dtoIn.listId,
    name: dtoIn.name,
    quantity: dtoIn.quantity || "",
    isDone: false,
    order: 3,
    uuAppErrorMap
  };

  res.json(dtoOut);
}

module.exports = {
  addItem
};
