const router = require("express").Router();
const admin = require("../middleware/admin.middleware");
const c = require("../controller/admin.controller");
const curriculum = require("../controller/curriculum.controller");

router.use(admin);
router.get("/pending-students", c.pendingStudents);
router.get("/document/:id", c.getDocument);
router.post("/approve/:id", c.approveStudent);

router.get("/curriculum/:gradeId", curriculum.getAdminCurriculum);
router.post("/curriculum/nodes", curriculum.createCurriculumNode);
router.patch("/curriculum/nodes/:nodeId", curriculum.updateCurriculumNode);

module.exports = router;
