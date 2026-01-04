import request from "supertest";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../../src/models/ShoppingList.js", () => ({
  default: {
    find: jest.fn()
  }
}));

const ShoppingList = (await import("../../src/models/ShoppingList.js")).default;
const app = (await import("../../src/app.js")).default;

function mockFindReturn(lists) {
  ShoppingList.find.mockReturnValue({
    sort() {
      return {
        lean: async () => lists
      };
    }
  });
}

describe("shoppingList/list", () => {
  test("happy day: includeArchived=false", async () => {
    mockFindReturn([
      { _id: "l1", name: "A", ownerId: "u1", isArchived: false }
    ]);

    const res = await request(app)
      .get("/shoppingList/list")
      .query({ includeArchived: "false" });

    expect(res.status).toBe(200);
    expect(ShoppingList.find).toHaveBeenCalledWith({ isArchived: false });
    expect(res.body.itemList).toHaveLength(1);
    expect(res.body.itemList[0]).toMatchObject({
      id: "l1",
      name: "A",
      ownerId: "u1",
      isArchived: false,
      itemsCount: 0,
      isOwner: true
    });
    expect(res.body.uuAppErrorMap).toEqual({});
  });

  test("happy day: includeArchived=true", async () => {
    mockFindReturn([
      { _id: "l1", name: "A", ownerId: "u2", isArchived: true }
    ]);

    const res = await request(app)
      .get("/shoppingList/list")
      .query({ includeArchived: "true" });

    expect(res.status).toBe(200);
    expect(ShoppingList.find).toHaveBeenCalledWith({});
    expect(res.body.itemList[0].isOwner).toBe(false);
    expect(res.body.uuAppErrorMap).toEqual({});
  });
});
