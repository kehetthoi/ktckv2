import express from "express";
const router = express.Router();

// Sử dụng import * as controller để tương thích với export const trong controller
import * as controller from "../controllers/teacherController.js"; 

router.get("/teachers", controller.getAllTeachers);
router.post("/teachers", controller.createTeacher);

// Dòng này là bắt buộc để khắc phục lỗi "does not provide an export named 'default'"
export default router;