import TeacherPosition from "../models/teacherPositionModel.js";

export const getAllTeacherPositions = async (req, res, next) => {
  try {
    const positions = await TeacherPosition.find({ isDeleted: false });
    res.status(200).json(positions);
  } catch (error) {
    next(error);
  }
};

export const createTeacherPosition = async (req, res, next) => {
  try {
    const { name, code, des, isActive } = req.body;

    const existingPosition = await TeacherPosition.findOne({ code });
    if (existingPosition) {
      return res.status(409).json({ message: "Position code already exists" });
    }

    const newPosition = new TeacherPosition({ name, code, des, isActive });
    await newPosition.save();

    res.status(201).json({
      message: "Teacher position created successfully",
      position: newPosition,
    });
  } catch (error) {
    next(error);
  }
};
