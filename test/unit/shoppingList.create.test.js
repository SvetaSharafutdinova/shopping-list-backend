import request from "supertest";
import { jest } from "@jest/globals";

jest.unstable_mockModule("../../src/models/ShoppingList.js", () => ({
  default: {
    create: jest.fn()
  }
}));

const ShoppingList = (await import("../../src/models/ShoppingList.js")).default;
const app = (await import("../../src/app.js")).default;

describe("shoppingList/create", () => {
  test("happy day", async () => {
    ShoppingList.create.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      name: "Test list",
      ownerId: "u1",
      isArchived: false
    });

    const res = await request(app)
      .post("/shoppingList/create")
      .send({ name: "Test list", isArchived: false });

    expect(res.status).toBe(200);
    expect(res.body.id).toBe("507f1f77bcf86cd799439011");
    expect(res.body.uuAppErrorMap).toEqual({});
  });

  test("alternative: missing name -> invalidDtoIn", async () => {
    const res = await request(app)
      .post("/shoppingList/create")
      .send({ isArchived: false });

    expect(res.status).toBe(400);
    expect(res.body.uuAppErrorMap.invalidDtoIn).toBeTruthy();
  });
});
