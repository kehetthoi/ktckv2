import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRes, mockQuery, mockSession } from "./helpers.js";

vi.mock("../models/teacherModel.js", () => {
  const Teacher = vi.fn(function (data) {
    Object.assign(this, data);
    this.save = vi.fn().mockResolvedValue({ _id: "teacher1", ...data });
  });
  Teacher.find = vi.fn();
  Teacher.findOne = vi.fn();
  Teacher.countDocuments = vi.fn();
  return { default: Teacher };
});

vi.mock("../models/userModel.js", () => {
  const User = vi.fn(function (data) {
    Object.assign(this, data);
    this.save = vi.fn().mockResolvedValue({ _id: "user1", ...data });
  });
  User.findOne = vi.fn();
  return { default: User };
});

vi.mock("mongoose", () => ({
  default: { startSession: vi.fn() },
}));

import Teacher from "../models/teacherModel.js";
import User from "../models/userModel.js";
import mongoose from "mongoose";
import {
  getAllTeachers,
  createTeacher,
} from "../controllers/teacherController.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getAllTeachers", () => {
  const rawTeachers = [
    {
      _id: "t1",
      code: "1234567890",
      isActive: true,
      userId: {
        name: "Alice",
        email: "alice@x.com",
        phoneNumber: "111",
        address: "Hanoi",
      },
      teacherPositions: [{ name: "Head" }, { name: "Mentor" }],
      degrees: [
        { type: "BSc", school: "HUS" },
        { type: "MSc", school: "HUST" },
      ],
    },
  ];

  it("uses default pagination and formats nested fields", async () => {
    const query = mockQuery(rawTeachers);
    Teacher.find.mockReturnValue(query);
    Teacher.countDocuments.mockResolvedValue(1);
    const res = mockRes();

    await getAllTeachers({ query: {} }, res);

    expect(Teacher.find).toHaveBeenCalledWith({ isDeleted: false });
    expect(query.skip).toHaveBeenCalledWith(0);
    expect(query.limit).toHaveBeenCalledWith(10);

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload.currentPage).toBe(1);
    expect(payload.totalPages).toBe(1);
    expect(payload.totalItems).toBe(1);
    expect(payload.data[0]).toMatchObject({
      _id: "t1",
      name: "Alice",
      email: "alice@x.com",
      teacherPositions: "Head, Mentor",
      degrees: "BSc at HUS; MSc at HUST",
    });
  });

  it("honors page/limit query params and computes skip", async () => {
    const query = mockQuery([]);
    Teacher.find.mockReturnValue(query);
    Teacher.countDocuments.mockResolvedValue(25);
    const res = mockRes();

    await getAllTeachers({ query: { page: "3", limit: "5" } }, res);

    expect(query.skip).toHaveBeenCalledWith(10);
    expect(query.limit).toHaveBeenCalledWith(5);
    const payload = res.json.mock.calls[0][0];
    expect(payload.currentPage).toBe(3);
    expect(payload.totalPages).toBe(5);
  });

  it("returns 500 when fetching fails", async () => {
    Teacher.find.mockImplementation(() => {
      throw new Error("boom");
    });
    const res = mockRes();

    await getAllTeachers({ query: {} }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Error fetching teachers" })
    );
  });
});

describe("createTeacher", () => {
  const body = {
    name: "Bob",
    email: "bob@x.com",
    phoneNumber: "222",
    address: "Hue",
    identity: "0123",
    dob: "1990-01-01",
    startDate: "2020-01-01",
    endDate: "2025-01-01",
    teacherPositions: ["p1"],
    degrees: [{ type: "BSc" }],
  };

  it("aborts and returns 400 when the email already exists", async () => {
    const session = mockSession();
    mongoose.startSession.mockResolvedValue(session);
    User.findOne.mockReturnValue({
      session: vi.fn().mockResolvedValue({ _id: "existing" }),
    });
    const res = mockRes();

    await createTeacher({ body }, res);

    expect(session.abortTransaction).toHaveBeenCalled();
    expect(session.endSession).toHaveBeenCalled();
    expect(Teacher).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ message: "Email already exists" });
  });

  it("creates user + teacher, generates a unique code, and commits", async () => {
    const session = mockSession();
    mongoose.startSession.mockResolvedValue(session);
    User.findOne.mockReturnValue({
      session: vi.fn().mockResolvedValue(null),
    });
    // First generated code collides, second is unique.
    Teacher.findOne
      .mockResolvedValueOnce({ _id: "dup" })
      .mockResolvedValueOnce(null);
    const res = mockRes();

    await createTeacher({ body }, res);

    expect(User).toHaveBeenCalledWith(
      expect.objectContaining({ email: "bob@x.com", role: "TEACHER" })
    );
    expect(Teacher.findOne).toHaveBeenCalledTimes(2);
    expect(Teacher).toHaveBeenCalledTimes(1);
    const teacherArgs = Teacher.mock.calls[0][0];
    expect(teacherArgs.userId).toBe("user1");
    expect(teacherArgs.code).toMatch(/^\d{10}$/);
    expect(session.commitTransaction).toHaveBeenCalled();
    expect(session.endSession).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Teacher created successfully" })
    );
  });

  it("aborts and returns 500 with the error message on failure", async () => {
    const session = mockSession();
    mongoose.startSession.mockResolvedValue(session);
    User.findOne.mockReturnValue({
      session: vi.fn().mockRejectedValue(new Error("kaboom")),
    });
    const res = mockRes();

    await createTeacher({ body }, res);

    expect(session.abortTransaction).toHaveBeenCalled();
    expect(session.endSession).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Error creating teacher",
      error: "kaboom",
    });
  });
});
