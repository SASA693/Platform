const { query, handle } = require("../db");

exports.addCourse = handle(async (req, res) => {
  const { grade_id, teacher_id, course_name, term, month_number } = req.body;
  await query(
    "INSERT INTO courses (grade_id,teacher_id,course_name,term,month_number) VALUES (@grade_id,@teacher_id,@course_name,@term,@month_number)",
    { grade_id, teacher_id, course_name, term, month_number });
  res.json("تم إضافة الكورس ✅");
});

exports.getCoursesByGrade = handle(async (req, res) => {
  const { recordset } = await query("SELECT * FROM courses WHERE grade_id=@id", { id: req.params.grade });
  res.json(recordset);
});

exports.addLecture = handle(async (req, res) => {
  const { course_id, lecture_title, video_url } = req.body;
  await query(
    "INSERT INTO lectures (course_id,lecture_title,video_url) VALUES (@course_id,@lecture_title,@video_url)",
    { course_id, lecture_title, video_url });
  res.json("تم إضافة المحاضرة ✅");
});

exports.getLectures = handle(async (req, res) => {
  const { recordset } = await query("SELECT * FROM lectures WHERE course_id=@id", { id: req.params.courseId });
  res.json(recordset);
});

exports.addAssignment = handle(async (req, res) => {
  const { lecture_id, assignment_title, description, deadline } = req.body;
  await query(
    "INSERT INTO assignments (lecture_id,assignment_title,description,deadline) VALUES (@lecture_id,@assignment_title,@description,@deadline)",
    { lecture_id, assignment_title, description, deadline });
  res.json("تم إضافة الواجب ✅");
});

exports.getAssignments = handle(async (req, res) => {
  const { recordset } = await query("SELECT * FROM assignments WHERE lecture_id=@id", { id: req.params.lectureId });
  res.json(recordset);
});

exports.addExam = handle(async (req, res) => {
  const { lecture_id, exam_title, total_marks } = req.body;
  await query(
    "INSERT INTO exams (lecture_id,exam_title,total_marks) VALUES (@lecture_id,@exam_title,@total_marks)",
    { lecture_id, exam_title, total_marks });
  res.json("تم إضافة الامتحان ✅");
});

exports.getExams = handle(async (req, res) => {
  const { recordset } = await query("SELECT * FROM exams WHERE lecture_id=@id", { id: req.params.lectureId });
  res.json(recordset);
});
