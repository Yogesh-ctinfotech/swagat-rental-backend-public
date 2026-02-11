import { apiHandler, apiResponse } from "../../utils/api.util.js";
import STATUS_CODES from "../../constants/statusCodes.js";
import Msg from "../../utils/messages.util.js";
import * as UserService from "./user.service.js";

export const getMyProfile = apiHandler(async (req, res) => {
  const userId = req.user.user_id;

  const profile = await UserService.getMyProfile(userId);

  return apiResponse(
    [STATUS_CODES.OK, Msg.profileFetched],
    "User",
    profile,
    res,
    "object",
  );
});

export const updateMyProfile = apiHandler(async (req, res) => {
  const userId = req.user.user_id;
  const  data  = req.body;

  console.log(data,"dtata")
  // Handle profile image
  console.log(req.files,"req.files")
  data.profile_image =
    req.files?.profile_image?.length > 0
      ? req.files.profile_image[0].location
      : null;

  const updatedUser = await UserService.updateMyProfile(userId, data);

  return apiResponse(
    [STATUS_CODES.OK, Msg.profileUpdated],
    "User",
    updatedUser,
    res,
    "object",
  );
});


export const getChatUsers = apiHandler(async (req, res) => {
  const userId = req.user.user_id;

  const users = await UserService.getChatUsers(userId);

  return apiResponse(
    [STATUS_CODES.OK, Msg.usersFetched],
    "Users",
    users,
    res,
    "array"
  );
});

export const getUserProfile = apiHandler(async (req, res) => {
  const userId = Number(req.params.id);

  const user = await UserService.getUserProfileById(userId);

  return apiResponse(
    [STATUS_CODES.OK, Msg.profileFetched],
    "User",
    user,
    res,
    "object"
  );
});
