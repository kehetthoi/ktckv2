import Teacher from "../models/teacherModel.js";
import User from "../models/userModel.js";
import mongoose from "mongoose";
import HttpError from "../errors/httpError.js";

const generateUniqueTeacherCode = async (session) => {
  let code;
  let isUnique = false;
  while (!isUnique) {
    code = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    const existingTeacher = await Teacher.findOne({ code }).session(session);
    if (!existingTeacher) {
      isUnique = true;
    }
  }
  return code;
};

export const getAllTeachers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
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
    next(error);
  }
};

export const createTeacher = async (req, res, next) => {
  let session;
  let savedTeacher;
  let operationError;

  try {
    session = await mongoose.startSession();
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

    await session.withTransaction(async () => {
      const existingUser = await User.findOne({ email }).session(session);
      if (existingUser) {
        throw new HttpError(409, "Email already exists");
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

      const teacherCode = await generateUniqueTeacherCode(session);

      const newTeacher = new Teacher({
        userId: savedUser._id,
        code: teacherCode,
        startDate,
        endDate,
        teacherPositions,
        degrees,
      });
      savedTeacher = await newTeacher.save({ session });
    });
  } catch (error) {
    operationError = error;
  }

  if (session) {
    try {
      await session.endSession();
    } catch (error) {
      operationError = operationError
        ? new AggregateError(
            [operationError, error],
            "Teacher creation failed and the database session could not close"
          )
        : error;
    }
  }

  if (operationError) {
    return next(operationError);
  }

  return res
    .status(201)
    .json({ message: "Teacher created successfully", teacher: savedTeacher });
};
