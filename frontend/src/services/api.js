import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api", // URL của backend server
});

// Teachers API
export const getTeachers = (page = 1, limit = 10) =>
  api.get(`/teachers?page=${page}&limit=${limit}`);
export const createTeacher = (teacherData) =>
  api.post("/teachers", teacherData);

// Teacher Positions API
export const getTeacherPositions = () => api.get("/teacher-positions");
export const createTeacherPosition = (positionData) =>
  api.post("/teacher-positions", positionData);

export default api;
