import TeacherPosition from "../models/teacherPositionModel.js";
import { sendError } from "../utils/response.js";

export const getAllTeacherPositions = async (req, res) => {
  try {
    const positions = await TeacherPosition.find({ isDeleted: false });
    res.status(200).json(positions);
  } catch (error) {
    sendError(res, 500, "Error fetching teacher positions", error);
  }
};

export const createTeacherPosition = async (req, res) => {
  try {
    const { name, code, des, isActive } = req.body;

    const existingPosition = await TeacherPosition.findOne({ code });
    if (existingPosition) {
      return sendError(res, 400, "Position code already exists");
    }

    const newPosition = new TeacherPosition({ name, code, des, isActive });
    await newPosition.save();

    res.status(201).json({
      message: "Teacher position created successfully",
      position: newPosition,
    });
  } catch (error) {
    sendError(res, 500, "Error creating teacher position", error);
  }
};
