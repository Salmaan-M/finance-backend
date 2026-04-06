const User = require("../models/User");

// GET all users (admin only)
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// UPDATE role or status
exports.updateUser = async (req, res) => {
  try {
    const { role, isActive } = req.body;
    const allowedRoles = ["viewer", "analyst", "admin"];

    // Validation
    if (!role && typeof isActive === "undefined") {
      return res.status(400).json({
        success: false,
        message: "Provide role or isActive to update"
      });
    }

    if (typeof role !== "undefined" && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role value"
      });
    }

    if (typeof isActive !== "undefined" && typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean"
      });
    }

    const updatePayload = {};
    if (typeof role !== "undefined") updatePayload.role = role;
    if (typeof isActive !== "undefined") updatePayload.isActive = isActive;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updatePayload,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};