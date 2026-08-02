const Swap = require("../models/SwapReq");
const ShiftAssignment = require("../models/shiftassignment");
const mongoose = require("mongoose");
const { filterUpcomingSwaps } = require("../utils/swapFilter");
const { getIO } = require("../sockets/initsocket");

exports.createRequest = async (req, res, next) => {
  try {
    const { fromAssignmentId, toAssignmentId, targetUser, isPublic, note } =
      req.body;

    const userId = req.user.userId;

    if (!fromAssignmentId || !toAssignmentId) {
      const err = new Error("Missing assignments");
      err.statusCode = 400;
      throw err;
    }

    if (fromAssignmentId === toAssignmentId) {
      const err = new Error("Invalid swap targets");
      err.statusCode = 400;
      throw err;
    }

    const from = await ShiftAssignment.findById(fromAssignmentId);
    const to = await ShiftAssignment.findById(toAssignmentId);

    if (!from || !to) {
      const err = new Error("Assignment not found");
      err.statusCode = 404;
      throw err;
    }

    // کاربر باید داخل شیفت مبدا باشد
    const isMember = from.userIds
      .map((u) => u.toString())
      .includes(userId.toString());

    if (!isMember) {
      const err = new Error("Not your shift");
      err.statusCode = 403;
      throw err;
    }

    // جلوگیری از self swap
    if (targetUser && targetUser.toString() === userId.toString()) {
      const err = new Error("You cannot swap with yourself");
      err.statusCode = 400;
      throw err;
    }

    // targetUser نباید داخل شیفت مبدا باشد
    const fromUsers = from.userIds.map((u) => u.toString());

    if (targetUser && fromUsers.includes(targetUser.toString())) {
      const err = new Error("Target user already in your shift");
      err.statusCode = 400;
      throw err;
    }

    // جلوگیری از درخواست تکراری
    let existing;

    if (isPublic) {
      existing = await Swap.findOne({
        fromAssignmentId,
        toAssignmentId,
        requestedBy: userId,
        isPublic: true,
        status: {
          $in: ["pending", "pendingAdmin"],
        },
      });
    } else {
      existing = await Swap.findOne({
        fromAssignmentId,
        toAssignmentId,
        requestedBy: userId,
        targetUser,
        isPublic: false,
        status: {
          $in: ["pending", "pendingAdmin"],
        },
      });
    }

    if (existing) {
      const err = new Error("Swap already exists");
      err.statusCode = 409;
      throw err;
    }

    const swap = await Swap.create({
      fromAssignmentId,
      toAssignmentId,
      requestedBy: userId,
      targetUser: isPublic ? null : targetUser,
      isPublic: !!isPublic,
      note,
      status: "pending",
    });

    const populatedSwap = await Swap.findById(swap._id)
      .populate("requestedBy", "name department")
      .populate("targetUser", "name department")
      .populate({
        path: "fromAssignmentId",
        populate: [
          { path: "shiftId" },
          { path: "userIds", select: "name department" },
        ],
      })
      .populate({
        path: "toAssignmentId",
        populate: [
          { path: "shiftId" },
          { path: "userIds", select: "name department" },
        ],
      });
    let role = "none";

    if (populatedSwap.requestedBy._id.toString() === userId.toString()) {
      role = "requester";
    }

    if (
      populatedSwap.targetUser &&
      populatedSwap.targetUser._id.toString() === userId.toString()
    ) {
      role = "receiver";
    }

    const swapForRequester = {
      ...populatedSwap.toObject(),
      role: "requester",
    };

    const swapForReceiver = {
      ...populatedSwap.toObject(),
      role: "receiver",
    };
    const io = getIO();
    if (populatedSwap.isPublic) {
      io.emit("swap:new", populatedSwap);
    } else {
      io.to(populatedSwap.requestedBy.toString()).emit("swap:new", swapForRequester);

      if (targetUser) {
        io.to(targetUser.toString()).emit("swap:new", swapForReceiver);
      }
    }

    res.status(201).json({
      message: "Swap request created",
      swap,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
exports.userDecision = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const swap = await Swap.findById(id);

    if (!swap) {
      throw Object.assign(new Error("Swap not found"), {
        statusCode: 404,
      });
    }

    // درخواست‌دهنده نباید درخواست خودش را قبول کند
    if (swap.requestedBy.toString() === req.user.userId.toString()) {
      throw Object.assign(new Error("You cannot accept your own swap"), {
        statusCode: 403,
      });
    }

    if (swap.status !== "pending") {
      throw Object.assign(new Error("Already processed"), {
        statusCode: 400,
      });
    }

    // ===========================
    // Public Swap
    // ===========================
    if (swap.isPublic) {
      if (swap.targetUser) {
        throw Object.assign(new Error("Already taken"), {
          statusCode: 409,
        });
      }

      if (action !== "accepted") {
        throw Object.assign(new Error("Invalid action"), {
          statusCode: 400,
        });
      }

      swap.targetUser = req.user.userId;
      swap.userAction = "accepted";
      swap.status = "pendingAdmin";
      swap.userActionAt = new Date();

      await swap.save();

      const io = getIO();

      io.emit("swap:update", swap);
      io.emit("swap:delete", swap._id);

      return res.json({ swap });
    }

    // ===========================
    // Private Swap
    // ===========================
    if (swap.targetUser.toString() !== req.user.userId.toString()) {
      throw Object.assign(new Error("Not allowed"), {
        statusCode: 403,
      });
    }

    if (action === "accepted") {
      swap.userAction = "accepted";
      swap.status = "pendingAdmin";
      swap.userActionAt = new Date();
    } else if (action === "rejected") {
      swap.userAction = "rejected";
      swap.status = "rejectedByUser";
      swap.userActionAt = new Date();
    } else {
      throw Object.assign(new Error("Invalid action"), {
        statusCode: 400,
      });
    }

    await swap.save();
    const io = getIO();

    io.to(swap.requestedBy.toString()).emit("swap:update");

    if (swap.targetUser) {
      io.to(swap.targetUser.toString()).emit("swap:update");
    }

    

    res.json({ swap });
  } catch (err) {
    next(err);
  }
};
exports.adminDecision = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    const swap = await Swap.findById(id)
      .populate("fromAssignmentId")
      .populate("toAssignmentId");

    if (!swap) {
      throw Object.assign(new Error("Swap not found"), {
        statusCode: 404,
      });
    }

    if (req.user.role !== "admin") {
      throw Object.assign(new Error("Admin only"), {
        statusCode: 403,
      });
    }

    if (swap.status !== "pendingAdmin") {
      throw Object.assign(new Error("Swap is not ready"), {
        statusCode: 400,
      });
    }

    // ==========================
    // Reject
    // ==========================
    if (action === "rejected") {
      swap.status = "rejectedByAdmin";
      swap.adminAction = "rejected";
      swap.adminActionAt = new Date();
      swap.adminId = req.user.userId;

      await swap.save();

      const io = getIO();
      io.emit("swap:update", swap);

      return res.json({ swap });
    }

    if (action !== "approved") {
      throw Object.assign(new Error("Invalid action"), {
        statusCode: 400,
      });
    }

    // ==========================
    // Approve
    // ==========================

    const from = swap.fromAssignmentId;
    const to = swap.toAssignmentId;

    if (!from || !to) {
      throw Object.assign(new Error("Assignment missing"), {
        statusCode: 404,
      });
    }

    const userA = swap.requestedBy.toString();
    const userB = swap.targetUser.toString();

    from.userIds = from.userIds.filter((id) => id.toString() !== userA);

    to.userIds = to.userIds.filter((id) => id.toString() !== userB);

    if (!from.userIds.some((id) => id.toString() === userB)) {
      from.userIds.push(userB);
    }

    if (!to.userIds.some((id) => id.toString() === userA)) {
      to.userIds.push(userA);
    }

    swap.status = "approved";
    swap.adminAction = "approved";
    swap.adminActionAt = new Date();
    swap.adminId = req.user.userId;

    await from.save();
    await to.save();
    await swap.save();

    const io = getIO();

    if (swap.isPublic) {
      io.emit("swap:update", swap);
    } else {
      io.to(req.user.userId.toString()).emit("swap:update", swap);

      io.to(targetUser.toString()).emit("swap:update", swap);
    }
    res.json({ swap });
  } catch (err) {
    next(err);
  }
};
exports.getPublicSwaps = async (req, res, next) => {
  try {
    const swaps = await Swap.find({
      isPublic: true,
      status: "pending",
      targetUser: null,

      // درخواست‌های خود کاربر نمایش داده نشود
      requestedBy: {
        $ne: req.user.userId,
      },
    })
      .sort({ createdAt: -1 })
      .populate("requestedBy", "name department")
      .populate({
        path: "fromAssignmentId",
        populate: [
          {
            path: "shiftId",
          },
          {
            path: "userIds",
            select: "name department",
          },
        ],
      })
      .populate({
        path: "toAssignmentId",
        populate: [
          {
            path: "shiftId",
          },
          {
            path: "userIds",
            select: "name department",
          },
        ],
      });

    const filteredSwaps = filterUpcomingSwaps(swaps);

    res.status(200).json({
      message: "Public swaps fetched",
      swaps: filteredSwaps,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
exports.getMySwaps = async (req, res, next) => {
  try {
    const userId = req.user.userId.toString();

    const swaps = await Swap.find({
      $or: [{ requestedBy: userId }, { targetUser: userId }],
    })
      .populate("requestedBy", "name")
      .populate("targetUser", "name")
      .populate({
        path: "fromAssignmentId",
        populate: {
          path: "shiftId",
        },
      })
      .populate({
        path: "toAssignmentId",
        populate: {
          path: "shiftId",
        },
      });

    const result = swaps.map((swap) => {
      let role = "none";

      if (swap.requestedBy && swap.requestedBy._id.toString() === userId) {
        role = "requester";
      }

      if (swap.targetUser && swap.targetUser._id.toString() === userId) {
        role = "receiver";
      }

      return {
        ...swap.toObject(),
        role,
      };
    });
    const filteredResult = filterUpcomingSwaps(result);
    res.status(200).json({
      message: "My swaps fetched",
      swaps: filteredResult,
    });
  } catch (err) {
    next(err);
  }
};
exports.getAvailableAssignments = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const assignments = await ShiftAssignment.find()
      .populate("shiftId")
      .populate("userIds", "name");

    const availableAssignments = assignments.filter((assignment) => {
      if (!assignment.shiftId) return false;

      if (assignment.shiftId.date < today) return false;

      const isCurrentUser = assignment.userIds.some(
        (user) => user._id.toString() === req.user.userId,
      );

      if (isCurrentUser) return false;

      return true;
    });

    res.status(200).json({
      message: "Available assignments fetched",
      assignments: availableAssignments,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
exports.getPendingAdminSwaps = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      const err = new Error("Admin only");
      err.statusCode = 403;
      throw err;
    }

    const swaps = await Swap.find({
      status: "pendingAdmin",
    })
      .populate("requestedBy", "name department")
      .populate("targetUser", "name department")
      .populate({
        path: "fromAssignmentId",
        populate: [
          {
            path: "shiftId",
          },
          {
            path: "userIds",
            select: "name",
          },
        ],
      })
      .populate({
        path: "toAssignmentId",
        populate: [
          {
            path: "shiftId",
          },
          {
            path: "userIds",
            select: "name",
          },
        ],
      })
      .sort({ createdAt: -1 });

    const filteredSwaps = filterUpcomingSwaps(swaps);

    res.status(200).json({
      message: "Pending admin swaps fetched",
      swaps: filteredSwaps,
    });
  } catch (err) {
    next(err);
  }
};
exports.cancelSwap = async (req, res, next) => {
  try {
    const { id } = req.params;

    const swap = await Swap.findById(id);

    if (!swap) {
      const err = new Error("Swap not found");
      err.statusCode = 404;
      throw err;
    }

    // فقط درخواست‌دهنده می‌تواند لغو کند
    if (swap.requestedBy.toString() !== req.user.userId.toString()) {
      const err = new Error("You are not allowed to cancel this swap");
      err.statusCode = 403;
      throw err;
    }

    // فقط وقتی هنوز کسی قبول نکرده باشد
    if (swap.status !== "pending") {
      const err = new Error("This swap can no longer be cancelled");
      err.statusCode = 400;
      throw err;
    }

    swap.status = "cancelled";
    swap.userAction = "pending";
    swap.adminAction = "pending";

    await swap.save();

    const io = getIO();

    // اگر عمومی بود از لیست عمومی حذف شود
    if (swap.isPublic) {
      io.emit("swap:delete", swap._id);
    }

    // درخواست‌دهنده
    io.to(swap.requestedBy.toString()).emit("swap:update");

    // اگر خصوصی بود، گیرنده هم آپدیت شود
    if (swap.targetUser) {
      io.to(swap.targetUser.toString()).emit("swap:update");
    }
    res.status(200).json({
      message: "Swap cancelled successfully",
      swap,
    });
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }

    next(err);
  }
};
