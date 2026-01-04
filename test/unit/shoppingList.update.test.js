import request from "supertest";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../../src/models/ShoppingList.js", () => ({
  default: {
    findById: jest.fn()
  }
}));

const ShoppingList = (await import("../../src/models/ShoppingList.js")).default;
const app = (await import("../../src/app.js")).default;

describe("shoppingList/update", () => {
  test("happy day: update name + isArchived", async () => {
    const listDoc = {
      _id: "l1",
      name: "Old",
      ownerId: "u1",
      isArchived: false,
      save: jest.fn()
    };

    ShoppingList.findById.mockResolvedValue(listDoc);

    const res = await request(app)
      .post("/shoppingList/update")
      .send({ id: "l1", name: "New", isArchived: true });

    expect(res.status).toBe(200);
    expect(listDoc.save).toHaveBeenCalled();
    expect(res.body).toMatchObject({
      id: "l1",
      name: "New",
      ownerId: "u1",
      isArchived: true
    });
    expect(res.body.uuAppErrorMap).toEqual({});
  });

  test("alternative: missing id -> invalidDtoIn", async () => {
    const res = await request(app)
      .post("/shoppingList/update")
      .send({ name: "X" });

    expect(res.status).toBe(400);
    expect(res.body.uuAppErrorMap.invalidDtoIn).toBeTruthy();
  });

  test("alternative: not owner -> notAuthorized", async () => {
    const listDoc = {
      _id: "l1",
      name: "Old",
      ownerId: "u2",
      isArchived: false,
      save: jest.fn()
    };

    ShoppingList.findById.mockResolvedValue(listDoc);

    const res = await request(app)
      .post("/shoppingList/update")
      .send({ id: "l1", name: "New" });

    expect(res.status).toBe(403);
    expect(res.body.uuAppErrorMap.notAuthorized).toBeTruthy();
  });

  test("alternative: nothing to update -> invalidDtoIn", async () => {
    const listDoc = {
      _id: "l1",
      name: "Old",
      ownerId: "u1",
      isArchived: false,
      save: jest.fn()
    };

    ShoppingList.findById.mockResolvedValue(listDoc);

    const res = await request(app)
      .post("/shoppingList/update")
      .send({ id: "l1" });

    expect(res.status).toBe(400);
    expect(res.body.uuAppErrorMap.invalidDtoIn).toBeTruthy();
  });
});
