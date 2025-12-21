import express from "express";
import ShoppingList from "../models/ShoppingList.js";
import Membership from "../models/Membership.js";

const router = express.Router();

router.post("/add", async (req, res) => {
  const dtoIn = req.body || {};
  const listId = String(dtoIn.listId || "");
  const userId = String(dtoIn.userId || "");
  const name = typeof dtoIn.name === "string" ? dtoIn.name.trim() : "";

  if (!listId || !userId || !name) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "listId, userId, name are required" }
      }
    });
  }

  const list = await ShoppingList.findById(listId);
  if (!list) {
    return res.status(404).json({
      uuAppErrorMap: {
        shoppingListNotFound: { type: "shoppingListNotFound", message: "List not found" }
      }
    });
  }

  const currentUserId = "u1";
  if (list.ownerId !== currentUserId) {
    return res.status(403).json({
      uuAppErrorMap: {
        notAuthorized: { type: "notAuthorized", message: "Only owner can add members" }
      }
    });
  }

  if (list.isArchived) {
    return res.status(400).json({
      uuAppErrorMap: {
        listIsArchived: { type: "listIsArchived", message: "List is archived" }
      }
    });
  }

  try {
    await Membership.create({ listId: list._id, userId, name });
  } catch (e) {
    return res.status(400).json({
      uuAppErrorMap: {
        memberAlreadyExists: { type: "memberAlreadyExists", message: "Member already exists" }
      }
    });
  }

  const members = await Membership.find({ listId: list._id }).sort({ createdAt: 1 }).lean();

  return res.status(200).json({
    members: members.map((m) => ({ id: m.userId, name: m.name })),
    uuAppErrorMap: {}
  });
});

router.post("/remove", async (req, res) => {
  const dtoIn = req.body || {};
  const listId = String(dtoIn.listId || "");
  const memberId = String(dtoIn.memberId || "");

  if (!listId || !memberId) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "listId and memberId are required" }
      }
    });
  }

  const list = await ShoppingList.findById(listId);
  if (!list) {
    return res.status(404).json({
      uuAppErrorMap: {
        shoppingListNotFound: { type: "shoppingListNotFound", message: "List not found" }
      }
    });
  }

  const currentUserId = "u1";
  if (list.ownerId !== currentUserId) {
    return res.status(403).json({
      uuAppErrorMap: {
        notAuthorized: { type: "notAuthorized", message: "Only owner can remove members" }
      }
    });
  }

  if (list.isArchived) {
    return res.status(400).json({
      uuAppErrorMap: {
        listIsArchived: { type: "listIsArchived", message: "List is archived" }
      }
    });
  }

  if (memberId === list.ownerId) {
    return res.status(400).json({
      uuAppErrorMap: {
        cannotRemoveOwner: { type: "cannotRemoveOwner", message: "Owner cannot be removed" }
      }
    });
  }

  await Membership.deleteOne({ listId: list._id, userId: memberId });

  const members = await Membership.find({ listId: list._id }).sort({ createdAt: 1 }).lean();

  return res.status(200).json({
    members: members.map((m) => ({ id: m.userId, name: m.name })),
    uuAppErrorMap: {}
  });
});

router.post("/leave", async (req, res) => {
  const dtoIn = req.body || {};
  const listId = String(dtoIn.listId || "");

  if (!listId) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "listId is required" }
      }
    });
  }

  const list = await ShoppingList.findById(listId);
  if (!list) {
    return res.status(404).json({
      uuAppErrorMap: {
        shoppingListNotFound: { type: "shoppingListNotFound", message: "List not found" }
      }
    });
  }

  const currentUserId = "u1";
  if (list.ownerId === currentUserId) {
    return res.status(403).json({
      uuAppErrorMap: {
        notAuthorized: { type: "notAuthorized", message: "Owner cannot leave" }
      }
    });
  }

  if (list.isArchived) {
    return res.status(400).json({
      uuAppErrorMap: {
        listIsArchived: { type: "listIsArchived", message: "List is archived" }
      }
    });
  }

  await Membership.deleteOne({ listId: list._id, userId: currentUserId });

  return res.status(200).json({
    listId,
    uuAppErrorMap: {}
  });
});

export default router;
