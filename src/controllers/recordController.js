const Record = require("../models/Record");

// CREATE
exports.createRecord = async (req, res) => {
  try {
    const { amount, type, category } = req.body;

    // Validation
    if (typeof amount === "undefined" || !type || !category) {
      return res.status(400).json({
        success: false,
        message: "Amount, type, and category are required"
      });
    }

    const record = await Record.create({
      ...req.body,
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      data: record
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// GET (search + pagination + filters)
exports.getRecords = async (req, res) => {
  try {
    let filter = { isDeleted: false };

    if (req.query.type) filter.type = req.query.type;
    if (req.query.category) filter.category = req.query.category;

    if (req.query.search) {
      filter.$or = [
        { notes: { $regex: req.query.search, $options: "i" } },
        { category: { $regex: req.query.search, $options: "i" } }
      ];
    }

    // DATE FILTER
    if (req.query.startDate && req.query.endDate) {
      filter.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const records = await Record.find(filter)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      success: true,
      count: records.length,
      data: records
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// UPDATE
exports.updateRecord = async (req, res) => {
  try {
    const record = await Record.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Record not found"
      });
    }

    res.json({
      success: true,
      data: record
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// SOFT DELETE
exports.deleteRecord = async (req, res) => {
  try {
    const record = await Record.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Record not found"
      });
    }

    res.json({
      success: true,
      message: "Record deleted"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// SUMMARY (income, expense, net)
exports.getSummary = async (req, res) => {
  try {
    const records = await Record.find({ isDeleted: false });

    let income = 0;
    let expense = 0;

    records.forEach(r => {
      if (r.type === "income") income += r.amount;
      else expense += r.amount;
    });

    res.json({
      success: true,
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// CATEGORY SUMMARY
exports.getCategorySummary = async (req, res) => {
  try {
    const data = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" }
        }
      }
    ]);

    res.json({
      success: true,
      data
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// MONTHLY SUMMARY
exports.getMonthly = async (req, res) => {
  try {
    const data = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { $month: "$date" },
          total: { $sum: "$amount" }
        }
      }
    ]);

    res.json({
      success: true,
      data
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// RECENT ACTIVITY
exports.getRecent = async (req, res) => {
  try {
    const records = await Record.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: records
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};