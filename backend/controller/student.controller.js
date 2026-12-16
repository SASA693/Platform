const { query, handle } = require("../db");

// courses of the student's teacher AND the student's grade
const myCourses = `
  FROM courses c
  JOIN student_teacher st ON st.teacher_id = c.teacher_id AND st.student_id = @student
  JOIN students s ON s.student_id = st.student_id
  JOIN grades g ON g.grade_id = c.grade_id AND g.grade_name = s.grade`;

exports.getMyCourses = handle(async (req, res) => {
  const { recordset } = await query(`SELECT c.* ${myCourses}`, { student: req.userId });
  res.json(recordset);
});

exports.getLectures = handle(async (req, res) => {
  const { recordset } = await query(
    `SELECT l.* ${myCourses}
     JOIN lectures l ON l.course_id = c.course_id
     WHERE c.course_id = @id`,
    { student: req.userId, id: req.params.courseId });
  res.json(recordset);
});

exports.getAssignments = handle(async (req, res) => {
  const { recordset } = await query(
    `SELECT a.* ${myCourses}
     JOIN lectures l ON l.course_id = c.course_id JOIN assignments a ON a.lecture_id = l.lecture_id
     WHERE l.lecture_id = @id`,
    { student: req.userId, id: req.params.lectureId });
  res.json(recordset);
});

exports.getExams = handle(async (req, res) => {
  const { recordset } = await query(
    `SELECT e.* ${myCourses}
     JOIN lectures l ON l.course_id = c.course_id JOIN exams e ON e.lecture_id = l.lecture_id
     WHERE l.lecture_id = @id`,
    { student: req.userId, id: req.params.lectureId });
  res.json(recordset);
});
