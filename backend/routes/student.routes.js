const router = require("express").Router();
const studentController = require("../controller/student.controller");
const curriculumController = require("../controller/student-curriculum.controller");
const verifyToken = require("../middleware/auth.middleware");

// الكورسات للطالب
router.get("/courses", verifyToken, studentController.getMyCourses);

// المناهج المنشورة للطالب
router.get("/curriculum", verifyToken, curriculumController.getMyCurriculum);

// متابعة الدروس
router.get("/progress", verifyToken, curriculumController.getMyProgress);
router.put("/progress/:nodeId", verifyToken, curriculumController.saveLessonProgress);

// المحاضرات
router.get("/lectures/:courseId", verifyToken, studentController.getLectures);

// الواجبات
router.get("/assignments/:lectureId", verifyToken, studentController.getAssignments);

// الامتحانات
router.get("/exams/:lectureId", verifyToken, studentController.getExams);

module.exports = router;
