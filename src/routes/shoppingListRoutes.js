import express from "express";
import ShoppingList from "../models/ShoppingList.js";
import Membership from "../models/Membership.js";
import Item from "../models/Item.js";


const router = express.Router();

router.get("/list", async (req, res) => {
  const includeArchived = String(req.query.includeArchived || "false") === "true";
  const currentUserId = "u1";

  const lists = await ShoppingList.find(includeArchived ? {} : { isArchived: false })
    .sort({ createdAt: -1 })
    .lean();

  const itemList = lists.map((l) => ({
    id: String(l._id),
    name: l.name,
    ownerId: l.ownerId,
    isArchived: l.isArchived,
    itemsCount: 0,
    isOwner: l.ownerId === currentUserId
  }));

  return res.status(200).json({
    itemList,
    uuAppErrorMap: {}
  });
});

router.get("/get", async (req, res) => {
  const id = String(req.query.id || "");

  if (!id) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "id is required" }
      }
    });
  }

  const list = await ShoppingList.findById(id).lean();

  if (!list) {
    return res.status(404).json({
      uuAppErrorMap: {
        shoppingListNotFound: { type: "shoppingListNotFound", message: "List not found" }
      }
    });
  }

  const members = await Membership.find({ listId: list._id })
    .sort({ createdAt: 1 })
    .lean();

  const items = await Item.find({ listId: list._id })
    .sort({ createdAt: 1 })
    .lean();

  return res.status(200).json({
    id: String(list._id),
    name: list.name,
    ownerId: list.ownerId,
    isArchived: list.isArchived,
    members: members.map((m) => ({ id: m.userId, name: m.name })),
    items: items.map((i) => ({ id: String(i._id), name: i.name, isDone: i.isDone })),
    uuAppErrorMap: {}
  });
});

router.post("/update", async (req, res) => {
  const dtoIn = req.body || {};
  const id = String(dtoIn.id || "");
  const name = dtoIn.name;
  const isArchived = dtoIn.isArchived;

  if (!id) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "id is required" }
      }
    });
  }

  const list = await ShoppingList.findById(id);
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
        notAuthorized: { type: "notAuthorized", message: "Only owner can update list" }
      }
    });
  }

  const patch = {};
  if (typeof name === "string") {
    const trimmed = name.trim();
    if (!trimmed) {
      return res.status(400).json({
        uuAppErrorMap: {
          invalidDtoIn: { type: "invalidDtoIn", message: "name must not be empty" }
        }
      });
    }
    patch.name = trimmed;
  }

  if (typeof isArchived === "boolean") {
    patch.isArchived = isArchived;
  }

  if (Object.keys(patch).length === 0) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "nothing to update" }
      }
    });
  }

  Object.assign(list, patch);
  await list.save();

  return res.status(200).json({
    id: String(list._id),
    name: list.name,
    ownerId: list.ownerId,
    isArchived: list.isArchived,
    uuAppErrorMap: {}
  });
});


router.post("/delete", async (req, res) => {
  const dtoIn = req.body || {};
  const id = String(dtoIn.id || "");

  if (!id) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: { type: "invalidDtoIn", message: "id is required" }
      }
    });
  }

  const list = await ShoppingList.findById(id);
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
        notAuthorized: { type: "notAuthorized", message: "Only owner can delete list" }
      }
    });
  }

  await ShoppingList.deleteOne({ _id: list._id });

  return res.status(200).json({
    id,
    uuAppErrorMap: {}
  });
});




router.post("/create", async (req, res) => {
  const dtoIn = req.body || {};
  const name = typeof dtoIn.name === "string" ? dtoIn.name.trim() : "";
  const isArchived = !!dtoIn.isArchived;

  if (!name) {
    return res.status(400).json({
      uuAppErrorMap: {
        invalidDtoIn: {
          type: "invalidDtoIn",
          message: "name is required"
        }
      }
    });
  }

  const ownerId = "u1";

  const created = await ShoppingList.create({
    name,
    ownerId,
    isArchived
  });

  return res.status(200).json({
    id: String(created._id),
    name: created.name,
    ownerId: created.ownerId,
    isArchived: created.isArchived,
    uuAppErrorMap: {}
  });
});

export default router;
