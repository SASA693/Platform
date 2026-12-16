const { query, handle } = require("../db");

function toTree(rows) {
  const nodes = new Map();
  for (const row of rows) nodes.set(row.node_id, { ...row, children: [] });

  const roots = [];
  for (const node of nodes.values()) {
    if (node.parent_node_id == null) {
      roots.push(node);
    } else {
      const parent = nodes.get(node.parent_node_id);
      if (parent) parent.children.push(node);
    }
  }
  return roots;
}

exports.getMyCurriculum = handle(async (req, res) => {
  const { recordset } = await query(
    `;WITH PublishedTree AS (
       SELECT n.node_id, n.subject_id, n.grade_id, n.parent_node_id,
              n.node_type, n.title, n.description, n.sort_order
       FROM dbo.students s
       INNER JOIN dbo.grades g ON g.grade_name = s.grade
       INNER JOIN dbo.subjects sb ON sb.grade_id = g.grade_id
       INNER JOIN dbo.curriculum_nodes n
         ON n.subject_id = sb.subject_id AND n.grade_id = g.grade_id
       WHERE s.student_id = @studentId
         AND s.account_status = 'APPROVED'
         AND n.parent_node_id IS NULL
         AND n.is_published = 1

       UNION ALL

       SELECT child.node_id, child.subject_id, child.grade_id, child.parent_node_id,
              child.node_type, child.title, child.description, child.sort_order
       FROM dbo.curriculum_nodes child
       INNER JOIN PublishedTree parent ON parent.node_id = child.parent_node_id
       WHERE child.is_published = 1
     )
     SELECT node_id, subject_id, grade_id, parent_node_id, node_type,
            title, description, sort_order
     FROM PublishedTree
     ORDER BY parent_node_id, sort_order, node_id
     OPTION (MAXRECURSION 100)`,
    { studentId: req.userId }
  );

  res.json(toTree(recordset));
});

exports.getMyProgress = handle(async (req, res) => {
  const { recordset } = await query(
    `SELECT p.progress_id, p.curriculum_node_id, p.status,
            p.watched_seconds, p.last_position_seconds,
            p.started_at, p.completed_at, p.last_accessed_at,
            n.title AS lesson_title
     FROM dbo.student_lesson_progress p
     INNER JOIN dbo.curriculum_nodes n ON n.node_id = p.curriculum_node_id
     WHERE p.student_id = @studentId
     ORDER BY p.last_accessed_at DESC`,
    { studentId: req.userId }
  );

  res.json(recordset);
});

exports.saveLessonProgress = handle(async (req, res) => {
  const nodeId = Number(req.params.nodeId);
  const watchedSeconds = Number(req.body.watched_seconds ?? 0);
  const lastPositionSeconds = Number(req.body.last_position_seconds ?? 0);
  const completed = req.body.completed === true;

  if (!Number.isInteger(nodeId) || nodeId <= 0)
    return res.status(400).json("معرّف الدرس غير صحيح");
  if (!Number.isSafeInteger(watchedSeconds) || watchedSeconds < 0 ||
      !Number.isSafeInteger(lastPositionSeconds) || lastPositionSeconds < 0)
    return res.status(400).json("وقت المشاهدة غير صحيح");

  const lesson = await query(
    `;WITH PublishedTree AS (
       SELECT n.node_id
       FROM dbo.students s
       INNER JOIN dbo.grades g ON g.grade_name = s.grade
       INNER JOIN dbo.subjects sb ON sb.grade_id = g.grade_id
       INNER JOIN dbo.curriculum_nodes n
         ON n.subject_id = sb.subject_id AND n.grade_id = g.grade_id
       WHERE s.student_id = @studentId
         AND s.account_status = 'APPROVED'
         AND n.parent_node_id IS NULL
         AND n.is_published = 1

       UNION ALL

       SELECT child.node_id
       FROM dbo.curriculum_nodes child
       INNER JOIN PublishedTree parent ON parent.node_id = child.parent_node_id
       WHERE child.is_published = 1
     )
     SELECT n.node_id
     FROM dbo.curriculum_nodes n
     INNER JOIN PublishedTree visible ON visible.node_id = n.node_id
     WHERE n.node_id = @nodeId AND n.node_type = 'lesson'
     OPTION (MAXRECURSION 100)`,
    { studentId: req.userId, nodeId }
  );

  if (!lesson.recordset.length)
    return res.status(404).json("الدرس غير موجود أو غير متاح لحسابك");

  const result = await query(
    `UPDATE dbo.student_lesson_progress
     SET watched_seconds = CASE
           WHEN @watchedSeconds > watched_seconds THEN @watchedSeconds
           ELSE watched_seconds
         END,
         last_position_seconds = @lastPositionSeconds,
         status = CASE WHEN @completed = 1 THEN 'COMPLETED' ELSE status END,
         started_at = COALESCE(started_at, SYSDATETIME()),
         completed_at = CASE
           WHEN @completed = 1 THEN COALESCE(completed_at, SYSDATETIME())
           ELSE completed_at
         END,
         last_accessed_at = SYSDATETIME(),
         updated_at = SYSDATETIME()
     WHERE student_id = @studentId AND curriculum_node_id = @nodeId;

     IF @@ROWCOUNT = 0
       INSERT INTO dbo.student_lesson_progress
         (student_id, curriculum_node_id, status, watched_seconds,
          last_position_seconds, started_at, completed_at)
       VALUES
         (@studentId, @nodeId,
          CASE WHEN @completed = 1 THEN 'COMPLETED' ELSE 'IN_PROGRESS' END,
          @watchedSeconds, @lastPositionSeconds, SYSDATETIME(),
          CASE WHEN @completed = 1 THEN SYSDATETIME() ELSE NULL END);

     SELECT progress_id, curriculum_node_id, status, watched_seconds,
            last_position_seconds, started_at, completed_at, last_accessed_at
     FROM dbo.student_lesson_progress
     WHERE student_id = @studentId AND curriculum_node_id = @nodeId;`,
    { studentId: req.userId, nodeId, watchedSeconds, lastPositionSeconds, completed }
  );

  res.json(result.recordset[0]);
});
