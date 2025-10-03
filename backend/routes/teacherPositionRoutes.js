import express from "express";
const router = express.Router();
import * as controller from "../controllers/teacherPositionController.js";
router.get("/teacher-positions", controller.getAllTeacherPositions);
router.post("/teacher-positions", controller.createTeacherPosition);
export default router;
