import request from "supertest";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../../src/models/ShoppingList.js", () => ({
  default: {
    findById: jest.fn(),
    deleteOne: jest.fn()
  }
}));

const ShoppingList = (await import("../../src/models/ShoppingList.js")).default;
const app = (await import("../../src/app.js")).default;

describe("shoppingList/delete", () => {
  test("happy day", async () => {
    ShoppingList.findById.mockResolvedValue({
      _id: "l1",
      ownerId: "u1"
    });

    ShoppingList.deleteOne.mockResolvedValue({ deletedCount: 1 });

    const res = await request(app)
      .post("/shoppingList/delete")
      .send({ id: "l1" });

    expect(res.status).toBe(200);
    expect(ShoppingList.deleteOne).toHaveBeenCalledWith({ _id: "l1" });
    expect(res.body).toMatchObject({ id: "l1" });
    expect(res.body.uuAppErrorMap).toEqual({});
  });

  test("alternative: missing id -> invalidDtoIn", async () => {
    const res = await request(app)
      .post("/shoppingList/delete")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.uuAppErrorMap.invalidDtoIn).toBeTruthy();
  });

  test("alternative: not found -> shoppingListNotFound", async () => {
    ShoppingList.findById.mockResolvedValue(null);

    const res = await request(app)
      .post("/shoppingList/delete")
      .send({ id: "missing" });

    expect(res.status).toBe(404);
    expect(res.body.uuAppErrorMap.shoppingListNotFound).toBeTruthy();
  });

  test("alternative: not owner -> notAuthorized", async () => {
    ShoppingList.findById.mockResolvedValue({
      _id: "l1",
      ownerId: "u2"
    });

    const res = await request(app)
      .post("/shoppingList/delete")
      .send({ id: "l1" });

    expect(res.status).toBe(403);
    expect(res.body.uuAppErrorMap.notAuthorized).toBeTruthy();
  });
});
