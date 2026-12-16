const path = require("path");
const { query, handle } = require("../db");

exports.pendingStudents = handle(async (req, res) => {
  const { recordset } = await query(
    `SELECT student_id, student_name, email, grade, phone, parent_phone
     FROM students WHERE account_status='PENDING'`);
  res.json(recordset);
});

exports.getDocument = handle(async (req, res) => {
  const { recordset } = await query(
    "SELECT TOP 1 file_path FROM student_documents WHERE student_id=@id", { id: req.params.id });
  if (!recordset.length) return res.status(404).json("غير موجود");
  res.sendFile(path.resolve(recordset[0].file_path));
});

// approve the student AND link him to the teacher, otherwise he sees no courses
exports.approveStudent = handle(async (req, res) => {
  const result = await query(
    `UPDATE students SET account_status='APPROVED' WHERE student_id=@id;
     IF @@ROWCOUNT > 0
       INSERT INTO student_teacher (student_id, teacher_id)
       SELECT @id, t.teacher_id FROM teachers t
       WHERE NOT EXISTS (SELECT 1 FROM student_teacher st
                         WHERE st.student_id=@id AND st.teacher_id=t.teacher_id);
     SELECT account_status FROM students WHERE student_id=@id;`,
    { id: req.params.id });
  if (!result.recordset.length) return res.status(404).json("غير موجود");
  res.json("تم تفعيل الحساب ✅");
});
