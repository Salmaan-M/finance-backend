const router = require("express").Router();

const {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord,
  getSummary,
  getCategorySummary,
  getRecent,
  getMonthly
} = require("../controllers/recordController");

const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");


//CREATE → admin only
router.post("/", protect, authorize("admin"), createRecord);

//READ → analyst + admin
router.get("/", protect, authorize("analyst", "admin"), getRecords);

//UPDATE → admin only
router.put("/:id", protect, authorize("admin"), updateRecord);

//DELETE → admin only
router.delete("/:id", protect, authorize("admin"), deleteRecord);

//Summary APIs
router.get("/summary", protect, authorize("viewer", "analyst", "admin"), getSummary);
router.get("/summary/category", protect, authorize("viewer", "analyst", "admin"), getCategorySummary);
router.get("/summary/recent", protect, authorize("viewer", "analyst", "admin"), getRecent);
router.get("/summary/monthly", protect, authorize("viewer", "analyst", "admin"), getMonthly);

module.exports = router;