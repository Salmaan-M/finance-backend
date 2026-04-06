process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";

jest.mock("../models/User", () => ({
  findOne: jest.fn(),
  create: jest.fn()
}));

const request = require("supertest");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const app = require("../server");

describe("Auth API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("registers a user and does not leak password", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: "u1",
      name: "Test",
      email: "test@example.com",
      password: "hashed-password",
      role: "viewer",
      isActive: true
    });

    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test",
        email: "test@example.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("_id");
    expect(res.body.data).not.toHaveProperty("password");
  });

  it("logs in an active user and returns token", async () => {
    const hashed = await bcrypt.hash("123456", 10);
    User.findOne.mockResolvedValue({
      _id: "u1",
      email: "test@example.com",
      password: hashed,
      role: "admin",
      isActive: true
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty("token");
  });

  it("blocks login for inactive users", async () => {
    const hashed = await bcrypt.hash("123456", 10);
    User.findOne.mockResolvedValue({
      _id: "u1",
      email: "test@example.com",
      password: hashed,
      role: "viewer",
      isActive: false
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: "test@example.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });
});