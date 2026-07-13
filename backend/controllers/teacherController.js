import Teacher from "../models/teacherModel.js";
import User from "../models/userModel.js";
import mongoose from "mongoose";

const generateUniqueTeacherCode = async () => {
  let code;
  let isUnique = false;
  while (!isUnique) {
    code = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    const existingTeacher = await Teacher.findOne({ code });
    if (!existingTeacher) {
      isUnique = true;
    }
  }
  return code;
};

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

export const getAllTeachers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const teachers = await Teacher.find({ isDeleted: false })
      .populate({
        path: "userId",
        select: "name email phoneNumber address",
      })
      .populate({
        path: "teacherPositions",
        select: "name",
      })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalTeachers = await Teacher.countDocuments({ isDeleted: false });

    const formattedTeachers = teachers.map((t) => ({
      _id: t._id,
      code: t.code,
      name: t.userId.name,
      email: t.userId.email,
      phoneNumber: t.userId.phoneNumber,
      isActive: t.isActive,
      address: t.userId.address,
      teacherPositions: t.teacherPositions.map((p) => p.name).join(", "), // Join position names
      degrees: t.degrees.map((d) => `${d.type} at ${d.school}`).join("; "), // Summarize degrees
    }));

    res.status(200).json({
      data: formattedTeachers,
      currentPage: page,
      totalPages: Math.ceil(totalTeachers / limit),
      totalItems: totalTeachers,
    });
  } catch (error) {
    console.error("Error fetching teachers:", error);
    res.status(500).json({ message: "Error fetching teachers" });
  }
};

export const createTeacher = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const {
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      startDate,
      endDate,
      teacherPositions,
      degrees,
    } = req.body;

    if (!isNonEmptyString(name) || !isNonEmptyString(email)) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(400)
        .json({ message: "Valid name and email are required" });
    }

    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Email already exists" });
    }

    const newUser = new User({
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      role: "TEACHER",
    });
    const savedUser = await newUser.save({ session });

    const teacherCode = await generateUniqueTeacherCode();

    const newTeacher = new Teacher({
      userId: savedUser._id,
      code: teacherCode,
      startDate,
      endDate,
      teacherPositions,
      degrees,
    });
    const savedTeacher = await newTeacher.save({ session });

    await session.commitTransaction();
    session.endSession();

    res
      .status(201)
      .json({ message: "Teacher created successfully", teacher: savedTeacher });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error creating teacher:", error);
    res.status(500).json({ message: "Error creating teacher" });
  }
};
