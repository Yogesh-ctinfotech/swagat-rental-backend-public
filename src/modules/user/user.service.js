import { withTransaction } from "../../utils/withTransaction.js";
import { ApiError } from "../../utils/api.util.js";
import STATUS_CODES from "../../constants/statusCodes.js";
import Msg from "../../utils/messages.util.js";
import * as UserModel from "./user.model.js";

export const getMyProfile = async (userId) => {
  return withTransaction(async (conn) => {
    const user = await UserModel.getUserByIdTx(conn, userId);

    if (!user) {
      throw new ApiError([STATUS_CODES.NOT_FOUND, Msg.userNotFound]);
    }

    return user;
  });
};

export const updateMyProfile = async (userId, payload) => {
  return withTransaction(async (conn) => {
    const user = await UserModel.getUserByIdTx(conn, userId);

    if (!user) {
      throw new ApiError([STATUS_CODES.NOT_FOUND, Msg.userNotFound]);
    }

    const allowedFields = [
      "first_name",
      "last_name",
      "username",
      "country_code",
      "phone_number",
      "status",
    ];

    const updateData = {};

    // 🔹 Text fields
    for (const field of allowedFields) {
      if (payload[field] !== undefined) {
        updateData[field] = payload[field];
      }
    }

    // 🔹 Auto full_name
    if (updateData.first_name || updateData.last_name) {
      updateData.full_name =
        `${updateData.first_name ?? user.first_name} ${updateData.last_name ?? user.last_name}`.trim();
    }

    // 🔹 Profile image upload (if sent)
    if (payload.profile_image) {
      updateData.profile_image = payload.profile_image;
    }

    // Nothing to update
    if (Object.keys(updateData).length === 0) {
      return user;
    }

    await UserModel.updateUserDynamic(conn, userId, updateData);

    return await UserModel.getUserByIdTx(conn, userId);
  });
};


export const getChatUsers = async (userId) => {
  return withTransaction(async (conn) => {
  return await UserModel.getChatUsers(conn,userId);
  })
};

export const getUserProfileById = async (userId) => {
  return withTransaction(async (conn) => {
    const user = await UserModel.getPublicUserByIdTx(conn, userId);

    if (!user) {
      throw new ApiError([STATUS_CODES.NOT_FOUND, Msg.userNotFound]);
    }

    return user;
  });
};
