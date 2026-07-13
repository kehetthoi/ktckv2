import TeacherPosition from "../models/teacherPositionModel.js";

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

export const getAllTeacherPositions = async (req, res) => {
  try {
    const positions = await TeacherPosition.find({ isDeleted: false });
    res.status(200).json(positions);
  } catch (error) {
    console.error("Error fetching teacher positions:", error);
    res.status(500).json({ message: "Error fetching teacher positions" });
  }
};

export const createTeacherPosition = async (req, res) => {
  try {
    const { name, code, des, isActive } = req.body;

    if (!isNonEmptyString(name) || !isNonEmptyString(code)) {
      return res
        .status(400)
        .json({ message: "Valid name and code are required" });
    }

    const existingPosition = await TeacherPosition.findOne({ code });
    if (existingPosition) {
      return res.status(400).json({ message: "Position code already exists" });
    }

    const newPosition = new TeacherPosition({
      name,
      code,
      des,
      isActive: typeof isActive === "boolean" ? isActive : undefined,
    });
    await newPosition.save();

    res.status(201).json({
      message: "Teacher position created successfully",
      position: newPosition,
    });
  } catch (error) {
    console.error("Error creating teacher position:", error);
    res.status(500).json({ message: "Error creating teacher position" });
  }
};
