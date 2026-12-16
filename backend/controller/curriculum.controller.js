const { query, handle } = require("../db");

const hierarchy = {
  1: { term: null, unit: "term", lesson: "unit" },
  2: { academic_year: null, part: "academic_year", chapter: "part", lesson: "chapter" },
  3: { academic_year: null, unit: "academic_year", chapter: "unit", lesson: "chapter" }
};

function validId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validOrder(value) {
  const order = Number(value ?? 0);
  return Number.isInteger(order) && order >= 0 ? order : null;
}

exports.getAdminCurriculum = handle(async (req, res) => {
  const gradeId = validId(req.params.gradeId);
  if (!gradeId) return res.status(400).json("معرّف الصف غير صحيح");

  const { recordset } = await query(
    `SELECT node_id, subject_id, grade_id, parent_node_id, node_type,
            title, description, sort_order, is_published, created_at, updated_at
     FROM dbo.curriculum_nodes
     WHERE grade_id = @gradeId
     ORDER BY parent_node_id, sort_order, node_id`,
    { gradeId }
  );

  res.json(recordset);
});

exports.createCurriculumNode = handle(async (req, res) => {
  const gradeId = validId(req.body.grade_id);
  const parentId = req.body.parent_node_id == null || req.body.parent_node_id === ""
    ? null
    : validId(req.body.parent_node_id);
  const nodeType = String(req.body.node_type || "");
  const title = String(req.body.title || "").trim();
  const description = req.body.description == null ? null : String(req.body.description);
  const sortOrder = validOrder(req.body.sort_order);
  const rules = hierarchy[gradeId];

  if (!gradeId || !rules || !Object.prototype.hasOwnProperty.call(rules, nodeType))
    return res.status(400).json("نوع العنصر لا يناسب الصف المحدد");
  if (req.body.parent_node_id != null && req.body.parent_node_id !== "" && !parentId)
    return res.status(400).json("العنصر الأب غير صحيح");
  if (!title || title.length > 200)
    return res.status(400).json("اكتب عنوانًا صحيحًا لا يتجاوز 200 حرف");
  if (sortOrder === null)
    return res.status(400).json("ترتيب العنصر يجب أن يكون رقمًا صحيحًا موجبًا أو صفرًا");

  const expectedParent = rules[nodeType];
  if (expectedParent === null && parentId !== null)
    return res.status(400).json("هذا العنصر يجب أن يكون في المستوى الرئيسي");
  if (expectedParent !== null && parentId === null)
    return res.status(400).json("يجب اختيار العنصر الأب");

  const subjectResult = await query(
    "SELECT subject_id FROM dbo.subjects WHERE grade_id = @gradeId",
    { gradeId }
  );
  if (!subjectResult.recordset.length)
    return res.status(404).json("لا توجد مادة مرتبطة بهذا الصف");

  const subjectId = subjectResult.recordset[0].subject_id;
  if (parentId !== null) {
    const parentResult = await query(
      `SELECT node_type, is_published
       FROM dbo.curriculum_nodes
       WHERE node_id = @parentId AND grade_id = @gradeId AND subject_id = @subjectId`,
      { parentId, gradeId, subjectId }
    );
    if (!parentResult.recordset.length)
      return res.status(400).json("العنصر الأب غير موجود في نفس الصف والمادة");
    if (parentResult.recordset[0].node_type !== expectedParent)
      return res.status(400).json("مستوى العنصر الأب غير صحيح");
    if (req.body.is_published === true && !parentResult.recordset[0].is_published)
      return res.status(400).json("انشر العنصر الأب أولًا");
  }

  const isPublished = req.body.is_published === true;
  const result = await query(
    `INSERT INTO dbo.curriculum_nodes
       (subject_id, grade_id, parent_node_id, node_type, title, description, sort_order, is_published)
     OUTPUT INSERTED.*
     VALUES
       (@subjectId, @gradeId, @parentId, @nodeType, @title, @description, @sortOrder, @isPublished)`,
    { subjectId, gradeId, parentId, nodeType, title, description, sortOrder, isPublished }
  );

  res.status(201).json(result.recordset[0]);
});

exports.updateCurriculumNode = handle(async (req, res) => {
  const nodeId = validId(req.params.nodeId);
  const title = String(req.body.title || "").trim();
  const description = req.body.description == null ? null : String(req.body.description);
  const sortOrder = validOrder(req.body.sort_order);
  const isPublished = req.body.is_published;

  if (!nodeId) return res.status(400).json("معرّف العنصر غير صحيح");
  if (!title || title.length > 200)
    return res.status(400).json("اكتب عنوانًا صحيحًا لا يتجاوز 200 حرف");
  if (sortOrder === null)
    return res.status(400).json("ترتيب العنصر غير صحيح");
  if (typeof isPublished !== "boolean")
    return res.status(400).json("حالة النشر غير صحيحة");

  const current = await query(
    `SELECT n.node_id, n.parent_node_id, p.is_published AS parent_is_published
     FROM dbo.curriculum_nodes n
     LEFT JOIN dbo.curriculum_nodes p ON p.node_id = n.parent_node_id
     WHERE n.node_id = @nodeId`,
    { nodeId }
  );
  if (!current.recordset.length) return res.status(404).json("العنصر غير موجود");
  if (isPublished && current.recordset[0].parent_node_id !== null &&
      !current.recordset[0].parent_is_published)
    return res.status(400).json("انشر العنصر الأب أولًا");

  const result = await query(
    `UPDATE dbo.curriculum_nodes
     SET title = @title,
         description = @description,
         sort_order = @sortOrder,
         is_published = @isPublished,
         updated_at = SYSDATETIME()
     OUTPUT INSERTED.*
     WHERE node_id = @nodeId`,
    { nodeId, title, description, sortOrder, isPublished }
  );

  res.json(result.recordset[0]);
});
