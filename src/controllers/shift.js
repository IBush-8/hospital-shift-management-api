const Shift = require("../models/shift");
const Assignment = require("../models/shiftassignment");

exports.getShifts = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { date, shiftType, history } = req.query;

    const filter = {};

    // اگر تاریخ خاصی درخواست نشده و history هم فعال نیست
    // فقط شیفت‌های امروز و آینده نمایش داده شوند.
    if (date) {
      filter.date = new Date(date);
    } else if (history !== "true") {
      filter.date = { $gte: today };
    }

    if (shiftType) {
      filter.shiftType = shiftType;
    }

    const shifts = await Shift.find(filter).sort({
      date: 1,
    });

    res.status(200).json({
      message: "Shifts fetched",
      shifts,
    });
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.assignShift = async (req, res, next) => {
  try {
    const { userIds, shiftId } = req.body;

    if (
      !userIds ||
      !Array.isArray(userIds) ||
      userIds.length === 0 ||
      !shiftId
    ) {
      const err = new Error("All fields are required!");
      err.statusCode = 400;
      throw err;
    }
    const existAssignment = await Assignment.findOne({ shiftId });

    if (existAssignment) {
      const err = new Error("این شیفت قبلاً تخصیص داده شده است.");
      err.statusCode = 400;
      throw err;
    }

    const assignment = new Assignment({
      userIds,
      shiftId,
      status: "assigned",
    });

    const result = await assignment.save();

    res.status(201).json({
      message: "Shift assigned",
      assignment: result,
    });
  } catch (error) {
    if (!error.statusCode) {
      error.statusCode = 500;
    }
    next(error);
  }
};
exports.myShifts = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    if (!userId) {
      const err = new Error("The user is not logged in");
      err.statusCode = 400;
      throw err;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const assignments = await Assignment.find({
      userIds: userId,
    }).populate("shiftId");

    const validAssignments = assignments
      .filter(
        (assignment) =>
          assignment.shiftId &&
          assignment.shiftId.date >= today
      )
      .sort(
        (a, b) =>
          new Date(a.shiftId.date) -
          new Date(b.shiftId.date)
      );

    res.status(200).json({
      message: "Assignments fetched",
      assignments: validAssignments,
    });
  } catch (error) {
    if (!error.statusCode) error.statusCode = 500;
    next(error);
  }
};
exports.getAssignment = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const assignments = await Assignment.find()
      .populate("shiftId")
      .populate("userIds", "name department role");

    const validAssignments = assignments
      .filter(
        (assignment) =>
          assignment.shiftId &&
          assignment.shiftId.date >= today
      )
      .sort(
        (a, b) =>
          new Date(a.shiftId.date) -
          new Date(b.shiftId.date)
      );

    res.status(200).json({
      message: "Assignments fetched",
      assignments: validAssignments,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
exports.updateAssignment = async (req, res, next) => {
  try {
    const assignmentId = req.params.assignmentId;

    if (!assignmentId) {
      const err = new Error("Assignment not found");
      err.statusCode = 404;
      throw err;
    }

    const { userIds } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      const err = new Error("At least one user is required");
      err.statusCode = 400;
      throw err;
    }

    const assignment = await Assignment.findByIdAndUpdate(
      assignmentId,
      { userIds },
      { new: true },
    );

    if (!assignment) {
      const err = new Error("Assignment not found");
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({
      message: "Assignment updated",
      assignment,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
