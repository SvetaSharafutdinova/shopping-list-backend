import request from "supertest";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../../src/models/ShoppingList.js", () => ({
  default: {
    findById: jest.fn()
  }
}));

jest.unstable_mockModule("../../src/models/Membership.js", () => ({
  default: {
    find: jest.fn()
  }
}));

jest.unstable_mockModule("../../src/models/Item.js", () => ({
  default: {
    find: jest.fn()
  }
}));

const ShoppingList = (await import("../../src/models/ShoppingList.js")).default;
const Membership = (await import("../../src/models/Membership.js")).default;
const Item = (await import("../../src/models/Item.js")).default;
const app = (await import("../../src/app.js")).default;

function mockFindChain(model, result) {
  model.mockReturnValue({
    sort() {
      return {
        lean: async () => result
      };
    }
  });
}

describe("shoppingList/get", () => {
  test("happy day", async () => {
    ShoppingList.findById.mockReturnValue({
      lean: async () => ({ _id: "l1", name: "A", ownerId: "u1", isArchived: false })
    });

    mockFindChain(Membership.find, [
      { userId: "u1", name: "Me" },
      { userId: "u2", name: "Petra" }
    ]);

    mockFindChain(Item.find, [
      { _id: "i1", name: "Milk", isDone: false },
      { _id: "i2", name: "Bread", isDone: true }
    ]);

    const res = await request(app)
      .get("/shoppingList/get")
      .query({ id: "l1" });

    expect(res.status).toBe(200);
    expect(ShoppingList.findById).toHaveBeenCalledWith("l1");
    expect(res.body).toMatchObject({
      id: "l1",
      name: "A",
      ownerId: "u1",
      isArchived: false
    });
    expect(res.body.members).toHaveLength(2);
    expect(res.body.items).toHaveLength(2);
    expect(res.body.uuAppErrorMap).toEqual({});
  });

  test("alternative: missing id -> invalidDtoIn", async () => {
    const res = await request(app).get("/shoppingList/get");

    expect(res.status).toBe(400);
    expect(res.body.uuAppErrorMap.invalidDtoIn).toBeTruthy();
  });

  test("alternative: not found -> shoppingListNotFound", async () => {
    ShoppingList.findById.mockReturnValue({
      lean: async () => null
    });

    const res = await request(app)
      .get("/shoppingList/get")
      .query({ id: "missing" });

    expect(res.status).toBe(404);
    expect(res.body.uuAppErrorMap.shoppingListNotFound).toBeTruthy();
  });
});
