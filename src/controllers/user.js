const User = require("../models/user");

exports.getUsers = async (req, res, next) => {
  try {
    const { name, personalCode, role,department } = req.query;
    const filter = {};
    if (name) filter.name = name;
    if (personalCode) filter.personalCode = personalCode;
    if (role) filter.role = role;
    if (department) filter.department = department;
    const users = await User.find(filter).select("-password -__v");

    if (!users) {
      const err = new Error("User alredy not exist!");
      err.statusCode = 400;
      throw err;
    }
    res.status(200).json({
      message: "Users Got",
      users

    });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
