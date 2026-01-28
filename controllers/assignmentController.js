const Assignment = require("../models/Assignment");

// ➕ Add Assignment
exports.addAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.create({
      ...req.body,
      userId: req.user.id,
    });
    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: "Error adding assignment" });
  }
};

// 📋 Get Assignments (Filter + Search + Sort + Date Filter)
exports.getAssignments = async (req, res) => {
  try {
    const {
      subject,
      status,
      search,
      sortBy,
      dueDate, // 👈 NEW (optional filter)
    } = req.query;

    let query = { userId: req.user.id };

    // 🔹 Filter by subject
    if (subject) {
      query.subject = subject;
    }

    // 🔹 Filter by status
    if (status) {
      query.status = status;
    }

    // 🔹 Filter by exact dueDate (OPTIONAL)
    if (dueDate) {
      const start = new Date(dueDate);
      const end = new Date(dueDate);
      end.setHours(23, 59, 59, 999);

      query.dueDate = { $gte: start, $lte: end };
    }

    // 🔹 Search (title OR subject)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
      ];
    }

    // 🔹 Sort
    let sort = {};

    if (sortBy === "dueDate") {
      sort.dueDate = 1; // nearest date first
    }

    if (sortBy === "priority") {
      sort.priority = -1; // High → Low
    }

    const assignments = await Assignment.find(query).sort(sort);
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: "Error fetching assignments" });
  }
};

// ✏️ Update Assignment
exports.updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: "Error updating assignment" });
  }
};

// 🗑 Delete Assignment
exports.deleteAssignment = async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ message: "Assignment deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting assignment" });
  }
};

// 📊 Dashboard Counts
exports.getDashboardCounts = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();

    const total = await Assignment.countDocuments({ userId });

    const pending = await Assignment.countDocuments({
      userId,
      status: "Pending",
    });

    const completed = await Assignment.countDocuments({
      userId,
      status: "Completed",
    });

    const overdue = await Assignment.countDocuments({
      userId,
      status: { $ne: "Completed" },
      dueDate: { $lt: today },
    });

    res.json({ total, pending, completed, overdue });
  } catch (error) {
    res.status(500).json({ message: "Dashboard error" });
  }
};
