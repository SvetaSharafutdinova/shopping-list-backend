const { addError } = require("../utils/errorMap");
const { checkProfile } = require("../utils/auth");

function createShoppingList(req, res) {
  const dtoIn = req.body;
  const uuAppErrorMap = {};

  if (!dtoIn.name || typeof dtoIn.name !== "string") {
    addError(
      uuAppErrorMap,
      "shoppingList/create/invalidName",
      "error",
      "name must be a non-empty string"
    );
  }

  if (dtoIn.description && typeof dtoIn.description !== "string") {
    addError(
      uuAppErrorMap,
      "shoppingList/create/invalidDescription",
      "warning",
      "description should be a string",
      { givenType: typeof dtoIn.description }
    );
  }

  if (dtoIn.initialItemList && !Array.isArray(dtoIn.initialItemList)) {
    addError(
      uuAppErrorMap,
      "shoppingList/create/invalidInitialItemList",
      "error",
      "initialItemList must be an array"
    );
  }

  if (
    !checkProfile(
      req,
      ["Public", "Owner", "Member"],
      uuAppErrorMap,
      "shoppingList/create/authFailed"
    )
  ) {
    return res.status(403).json({ uuAppErrorMap });
  }

  const dtoOut = {
    awid: "shopping-list-app-awid-001",
    id: "shopping-list-0001",
    name: dtoIn.name,
    description: dtoIn.description || "",
    ownerUuIdentity: "user-12345",
    isArchived: false,
    createdAt: new Date().toISOString(),
    itemCount: Array.isArray(dtoIn.initialItemList)
      ? dtoIn.initialItemList.length
      : 0,
    uuAppErrorMap
  };

  res.json(dtoOut);
}

function getShoppingList(req, res) {
  const dtoIn = req.query;
  const uuAppErrorMap = {};

  if (!dtoIn.id || typeof dtoIn.id !== "string") {
    addError(
      uuAppErrorMap,
      "shoppingList/get/invalidId",
      "error",
      "id is required and must be string"
    );
  }

  if (
    !checkProfile(
      req,
      ["Owner", "Member"],
      uuAppErrorMap,
      "shoppingList/get/authFailed"
    )
  ) {
    return res.status(403).json({ uuAppErrorMap });
  }

  const dtoOut = {
    awid: "shopping-list-app-awid-001",
    id: dtoIn.id,
    name: "Weekend Groceries",
    description: "Shopping list for the coming weekend",
    ownerUuIdentity: "user-12345",
    isArchived: false,
    createdAt: "2025-11-29T10:15:00.000Z",
    updatedAt: new Date().toISOString(),
    memberList: [
      { uuIdentity: "user-12345", name: "List Owner", role: "owner" },
      { uuIdentity: "user-67890", name: "John Member", role: "member" }
    ],
    itemList: [
      {
        id: "item-0001",
        name: "Milk",
        quantity: "2 bottles",
        isDone: false,
        order: 1
      },
      {
        id: "item-0002",
        name: "Bread",
        quantity: "1 loaf",
        isDone: true,
        order: 2
      }
    ],
    uuAppErrorMap
  };

  res.json(dtoOut);
}

module.exports = {
  createShoppingList,
  getShoppingList
};
