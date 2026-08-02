const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const shiftAssignmentSchema = new Schema({
  shiftId: {
    type: Schema.Types.ObjectId,
    ref: "Shift",
    required: true
  },
  userIds: [{
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  }],
  status: {
    type: String,
    enum: ["assigned", "swapped", "cancelled"],
    default: "assigned"
  },
  assignedBy: {
    type: Schema.Types.ObjectId,
    ref: "User" // admin
  }
}, {
  timestamps: true
});
module.exports=mongoose.model("ShiftAssignment",shiftAssignmentSchema)
