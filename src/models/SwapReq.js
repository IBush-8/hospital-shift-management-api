const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const swapRequestSchema = new Schema(
  {
    fromAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: "ShiftAssignment",
      required: true,
    },

    toAssignmentId: {
      type: Schema.Types.ObjectId,
      ref: "ShiftAssignment",
      required: true,
    },

    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    targetUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    isPublic: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: [
        "pending", // تازه ساخته شده
        "cancelled",
        "rejectedByUser", // کاربر دوم رد کرده
        "pendingAdmin", // فرستاده شده برای ادمین
        "approved", // تایید نهایی
        "rejectedByAdmin", // رد نهایی
      ],
      default: "pending",
    },

    userAction: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },

    adminAction: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    userActionAt: Date,
    adminActionAt: Date,

    adminId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  },
);
module.exports = mongoose.model("SwapReq", swapRequestSchema);
