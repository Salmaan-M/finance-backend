const mongoose = require("mongoose");

const recordSchema = new mongoose.Schema({
  amount: Number,
  type: { type: String, enum: ["income", "expense"] },
  category: String,
  date: Date,
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  isDeleted: { type: Boolean, default: false }
},{timestamps:true});

module.exports = mongoose.model("Record", recordSchema);