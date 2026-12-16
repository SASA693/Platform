const router = require("express").Router();
const coursesController = require("../controller/courses.controller");

const admin = require("../middleware/admin.middleware");

// Courses
router.post("/add-course", admin, coursesController.addCourse);
router.get("/:grade", coursesController.getCoursesByGrade);

// Lectures
router.post("/add-lecture", admin, coursesController.addLecture);
router.get("/lectures/:courseId", admin, coursesController.getLectures);

// Assignments
router.post("/add-assignment", admin, coursesController.addAssignment);
router.get("/assignments/:lectureId", admin, coursesController.getAssignments);

// Exams
router.post("/add-exam", admin, coursesController.addExam);
router.get("/exams/:lectureId", admin, coursesController.getExams);

module.exports = router;
