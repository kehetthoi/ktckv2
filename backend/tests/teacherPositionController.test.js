import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockRes } from "./helpers.js";

vi.mock("../models/teacherPositionModel.js", () => {
  const TeacherPosition = vi.fn(function (data) {
    Object.assign(this, data);
    this.save = vi.fn().mockResolvedValue(this);
  });
  TeacherPosition.find = vi.fn();
  TeacherPosition.findOne = vi.fn();
  return { default: TeacherPosition };
});

import TeacherPosition from "../models/teacherPositionModel.js";
import {
  getAllTeacherPositions,
  createTeacherPosition,
} from "../controllers/teacherPositionController.js";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getAllTeacherPositions", () => {
  it("returns only non-deleted positions with status 200", async () => {
    const positions = [{ _id: "p1", name: "Head" }];
    TeacherPosition.find.mockResolvedValue(positions);
    const res = mockRes();

    await getAllTeacherPositions({}, res);

    expect(TeacherPosition.find).toHaveBeenCalledWith({ isDeleted: false });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(positions);
  });

  it("returns 500 when the query throws", async () => {
    const error = new Error("db down");
    TeacherPosition.find.mockRejectedValue(error);
    const res = mockRes();

    await getAllTeacherPositions({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Error fetching teacher positions",
      error,
    });
  });
});

describe("createTeacherPosition", () => {
  const body = { name: "Head", code: "HD", des: "desc", isActive: true };

  it("rejects a duplicate code with status 400 and does not save", async () => {
    TeacherPosition.findOne.mockResolvedValue({ _id: "existing" });
    const res = mockRes();

    await createTeacherPosition({ body }, res);

    expect(TeacherPosition.findOne).toHaveBeenCalledWith({ code: "HD" });
    expect(TeacherPosition).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Position code already exists",
    });
  });

  it("creates and saves a new position with status 201", async () => {
    TeacherPosition.findOne.mockResolvedValue(null);
    const res = mockRes();

    await createTeacherPosition({ body }, res);

    expect(TeacherPosition).toHaveBeenCalledWith(body);
    const instance = TeacherPosition.mock.instances[0];
    expect(instance.save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Teacher position created successfully",
      })
    );
  });

  it("returns 500 when the uniqueness lookup throws", async () => {
    const error = new Error("boom");
    TeacherPosition.findOne.mockRejectedValue(error);
    const res = mockRes();

    await createTeacherPosition({ body }, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Error creating teacher position",
      error,
    });
  });
});
