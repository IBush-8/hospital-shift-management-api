const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

exports.signUp = async (req, res, next) => {
  try {
    const { name, personalCode, department, password } = req.body;
    const role = req.body.role || "nurse";
    if (!name || !personalCode || !department || !password) {
      const err = new Error("All fields are required.");
      err.statusCode = 400;
      throw err;
    }
    const existUser = await User.findOne({ personalCode: personalCode });
    if (existUser) {
      const err = new Error("User already exists.");
      err.statusCode = 400;
      throw err;
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name: name,
      personalCode: personalCode,
      role: role,
      department: department,
      password: hashedPassword,
    });
    const result = await user.save();
    res.status(201).json({
      message: "User Added",
      user: {
        id: result._id,
        name: result.name,
        personalCode: result.personalCode,
        role: result.role,
        department: result.department,
      },
    });
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
exports.Login = async (req, res, next) => {
  try {
    const { personalCode, password } = req.body;
    if (!personalCode || !password) {
      const error = new Error("All Field Are Required");
      error.statusCode = 400;
      throw error;
    }
    const user = await User.findOne({ personalCode: personalCode });
    if (!user) {
      const error = new Error("User Not Found");
      error.statusCode = 404;
      throw error;
    }
    const checkPass = await bcrypt.compare(password, user.password);
    if (!checkPass) {
      const error = new Error("Password is Incorrect");
      error.statusCode = 401;
      throw error;
    }
    const token = jwt.sign(
      { userId: user._id, role: user.role, userName: user.name },
      process.env.JWT_SECRET,
    );
    res.status(200).json({
      message: "Login seccessful",
      token,
    });
  } catch (error) {
    if (!error.statusCode) {
      error.statusCode = 500;
    }
    next(error);
  }
};
