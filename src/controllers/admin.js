const User = require("../models/user");
const Shift = require("../models/shift");
const shift = require("../models/shift");

exports.addShift = async (req, res, next) => {
  try {
    const date = req.body.date;
    const shiftType = req.body.shiftType;

    if (!date || !shiftType) {
      const error = new Error("Missing required fields");
      error.statusCode = 400;
      throw error;
    }
    const existShift = await Shift.findOne({ date, shiftType });

    if (existShift) {
      const err = new Error("شیفت هم اکنون وجود دارد");
      err.statusCode = 409;
      throw err;
    }
    const shift = new Shift({
      date: date,
      shiftType: shiftType,
    });
    const result = await shift.save();
    res.status(201).json({
      message: "Shift created successfully",
      shift: result,
    });
  } catch (error) {
    if (!error.statusCode) {
      error = new Error(" Internal Server Err");
      error.statusCode = 500;
    }
    next(error);
  }
};
exports.editShift = async (req, res, next) => {
  try {
    const { shiftId } = req.params;
    const { date, shiftType } = req.body;

    const updatedShift = await Shift.findByIdAndUpdate(
      shiftId,
      {
        date,
        shiftType,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedShift) {
      const err = new Error("Shift not found");
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({
      message: "Shift updated successfully",
      shift: updatedShift,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
exports.updateUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const { name, personalCode, role, department } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        name,
        personalCode,
        role,
        department,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      const err = new Error("User Not Found");
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    if (!error.statusCode) error.statusCode = 500;
    next(error);
  }
};
exports.disActiveUser = async (req, res, next) => {
  try {
    const id = req.params.userId;

    if (!id) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true },
    );

    if (!user) {
      const err = new Error("User not found in database");
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({
      message: "User deactivated",
      user,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
exports.activeUser = async (req, res, next) => {
  try {
    const id = req.params.userId;

    const user = await User.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true },
    );

    if (!user) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }

    res.status(200).json({
      message: "User activated",
      user,
    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
