import express from "express";
import ShoppingList from "../models/ShoppingList.js";
import Membership from "../models/Membership.js";
import Item from "../models/Item.js";

const router = express.Router();

async function hasAccess(listId, currentUserId) {
  const list = await ShoppingList.findById(listId).lean();
  if (!list) return { ok: false, status: 404, error: "shoppingListNotFound", message: "List not found" };

  if (list.ownerId === currentUserId) return { ok: true, list, role: "OWNER" };

  const member = await Membership.findOne({ listId: list._id, userId: currentUserId }).lean();
  if (!member) return { ok: false, status: 403, error: "notAuthorized", message: "No access to list" };

  return { ok: true, list, role: "MEMBER" };
}

router.post("/create", async (req, res) => {
  const dtoIn = req.body || {};
  const listId = String(dtoIn.listId || "");
  const name = typeof dtoIn.name === "string" ? dtoIn.name.trim() : "";

  if (!listId || !name) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "listId and name are required" }
      }
    });
  }

  const currentUserId = "u1";
  const access = await hasAccess(listId, currentUserId);

  if (!access.ok) {
    return res.status(access.status).json({
      uuAppErrorMap: {
        [access.error]: { type: access.error, message: access.message }
      }
    });
  }

  if (access.list.isArchived) {
    return res.status(400).json({
      uuAppErrorMap: {
        listIsArchived: { type: "listIsArchived", message: "List is archived" }
      }
    });
  }

  const created = await Item.create({
    listId: access.list._id,
    name,
    isDone: false
  });

  return res.status(200).json({
    item: { id: String(created._id), name: created.name, isDone: created.isDone },
    uuAppErrorMap: {}
  });
});

router.post("/delete", async (req, res) => {
  const dtoIn = req.body || {};
  const listId = String(dtoIn.listId || "");
  const itemId = String(dtoIn.itemId || "");

  if (!listId || !itemId) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "listId and itemId are required" }
      }
    });
  }

  const currentUserId = "u1";
  const access = await hasAccess(listId, currentUserId);

  if (!access.ok) {
    return res.status(access.status).json({
      uuAppErrorMap: {
        [access.error]: { type: access.error, message: access.message }
      }
    });
  }

  if (access.list.isArchived) {
    return res.status(400).json({
      uuAppErrorMap: {
        listIsArchived: { type: "listIsArchived", message: "List is archived" }
      }
    });
  }

  const deleted = await Item.deleteOne({ _id: itemId, listId: access.list._id });
  if (deleted.deletedCount === 0) {
    return res.status(404).json({
      uuAppErrorMap: {
        itemNotFound: { type: "itemNotFound", message: "Item not found" }
      }
    });
  }

  return res.status(200).json({
    itemId,
    uuAppErrorMap: {}
  });
});

router.post("/toggleDone", async (req, res) => {
  const dtoIn = req.body || {};
  const listId = String(dtoIn.listId || "");
  const itemId = String(dtoIn.itemId || "");

  if (!listId || !itemId) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "listId and itemId are required" }
      }
    });
  }

  const currentUserId = "u1";
  const access = await hasAccess(listId, currentUserId);

  if (!access.ok) {
    return res.status(access.status).json({
      uuAppErrorMap: {
        [access.error]: { type: access.error, message: access.message }
      }
    });
  }

  if (access.list.isArchived) {
    return res.status(400).json({
      uuAppErrorMap: {
        listIsArchived: { type: "listIsArchived", message: "List is archived" }
      }
    });
  }

  const item = await Item.findOne({ _id: itemId, listId: access.list._id });
  if (!item) {
    return res.status(404).json({
      uuAppErrorMap: {
        itemNotFound: { type: "itemNotFound", message: "Item not found" }
      }
    });
  }

  item.isDone = !item.isDone;
  await item.save();

  return res.status(200).json({
    item: { id: String(item._id), name: item.name, isDone: item.isDone },
    uuAppErrorMap: {}
  });
});

export default router;
