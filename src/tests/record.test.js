process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";

jest.mock("../models/User", () => ({
  findById: jest.fn()
}));

jest.mock("../models/Record", () => ({
  find: jest.fn(),
  aggregate: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn()
}));

const jwt = require("jsonwebtoken");
const request = require("supertest");
const app = require("../server");
const User = require("../models/User");
const Record = require("../models/Record");

const makeToken = (role = "viewer") =>
  jwt.sign({ id: "u1", role }, process.env.JWT_SECRET);

describe("Record API access control", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fails without token", async () => {
    const res = await request(app).get("/api/records");
    expect(res.statusCode).toBe(401);
  });

  it("allows viewer to read dashboard summary", async () => {
    const token = makeToken("viewer");
    User.findById.mockResolvedValue({ _id: "u1", role: "viewer", isActive: true });
    Record.find.mockResolvedValue([
      { type: "income", amount: 1000 },
      { type: "expense", amount: 400 }
    ]);

    const res = await request(app)
      .get("/api/records/summary")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.totalIncome).toBe(1000);
    expect(res.body.totalExpense).toBe(400);
    expect(res.body.netBalance).toBe(600);
  });

  it("blocks viewer from creating records", async () => {
    const token = makeToken("viewer");
    User.findById.mockResolvedValue({ _id: "u1", role: "viewer", isActive: true });

    const res = await request(app)
      .post("/api/records")
      .set("Authorization", `Bearer ${token}`)
      .send({
        amount: 100,
        type: "income",
        category: "Salary"
      });

    expect(res.statusCode).toBe(403);
  });
});