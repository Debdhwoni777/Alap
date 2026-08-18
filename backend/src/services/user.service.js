import UserModel from "../models/user.model.js";

export const findByIdUserService = async (userId) => {
  return await UserModel.findById(userId);
};

export const getUsersService = async (userId) => {
  const users = await UserModel.find({
    _id: { $ne: userId },
  }).select("-password -__v");

  return users;
}; 