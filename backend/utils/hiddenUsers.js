import User from "../models/user.js";

const hidden = [{ isActive: false }, { isSuspended: true }];

export const getHiddenUserIds = () => User.distinct("_id", { $or: hidden });

export const isUserHidden = async (userId) =>
    Boolean(await User.exists({ _id: userId, $or: hidden }));