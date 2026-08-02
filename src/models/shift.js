const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const shiftSchema = new Schema({
  date: { type: Date, required: true },
  shiftType: {
    type: String,
    enum: ["morning", "evening", "night"],
    required: true,
  },
});

module.exports = mongoose.model("Shift", shiftSchema);
