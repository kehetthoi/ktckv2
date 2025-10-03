import TeacherPosition from "../models/teacherPositionModel.js";

export const getAllTeacherPositions = async (req, res) => {
  try {
    const positions = await TeacherPosition.find({ isDeleted: false });
    res.status(200).json(positions);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching teacher positions", error });
  }
};

export const createTeacherPosition = async (req, res) => {
  try {
    const { name, code, des, isActive } = req.body;

    const existingPosition = await TeacherPosition.findOne({ code });
    if (existingPosition) {
      return res.status(400).json({ message: "Position code already exists" });
    }

    const newPosition = new TeacherPosition({ name, code, des, isActive });
    await newPosition.save();

    res.status(201).json({
      message: "Teacher position created successfully",
      position: newPosition,
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating teacher position", error });
  }
};
