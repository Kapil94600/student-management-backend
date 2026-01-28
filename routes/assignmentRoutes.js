const express = require("express");
const auth = require("../middleware/authMiddleware");
const {
  addAssignment,
  getAssignments,
  updateAssignment,
  deleteAssignment,
  getDashboardCounts,
} = require("../controllers/assignmentController");

const router = express.Router();

/**
 * 🔥 IMPORTANT RULE
 * Static routes (like /dashboard) ALWAYS above dynamic or "/" routes
 */

// ✅ DASHBOARD ROUTE
router.get("/dashboard", auth, getDashboardCounts);

// ✅ CRUD ROUTES
router.post("/", auth, addAssignment);
router.get("/", auth, getAssignments);
router.put("/:id", auth, updateAssignment);
router.delete("/:id", auth, deleteAssignment);

module.exports = router;
