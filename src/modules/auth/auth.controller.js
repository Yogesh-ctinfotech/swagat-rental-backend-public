import { apiHandler, apiResponse } from "../../utils/api.util.js";
import STATUS_CODES from "../../constants/statusCodes.js";
import Msg from "../../utils/messages.util.js";
import * as AuthService from "./auth.service.js";

export const register = apiHandler(async (req, res) => {
  const result = await AuthService.registerUser(req.body);

  return apiResponse(
    [STATUS_CODES.CREATED, Msg.registrationSuccess],
    "User",
    result,
    res,
    "object"
  );
});


export const verifyEmail = apiHandler(async (req, res) => {
  const result = await AuthService.verifyEmailOtp(req.body);

  return apiResponse(
    [STATUS_CODES.OK, Msg.emailVerified],
    "User",
    result,
    res,
    "object"
  );
});

export const resendOtp = apiHandler(async (req, res) => {
  const result = await AuthService.resendEmailOtp(req.body.email);

  return apiResponse(
    [STATUS_CODES.OK, Msg.otpResent],
    "OTP",
    result,
    res,
    "object"
  );
});

export const login = apiHandler(async (req, res) => {
  const result = await AuthService.loginUser(req.body);

  return apiResponse(
    [STATUS_CODES.OK, Msg.loginSuccess],
    "User",
    result,
    res,
    "object"
  );
});

// export const forgotPassword = apiHandler(async (req, res) => {
//   const result = await AuthService.forgotPassword(req.body.email);

//   return apiResponse(
//     [STATUS_CODES.OK, Msg.forgotPasswordOtpSent],
//     "OTP",
//     result,
//     res,
//     "object"
//   );
// });

export const forgotPassword = apiHandler(async (req, res) => {
  const result = await AuthService.forgotPassword(req.body.email);

  return apiResponse(
    [STATUS_CODES.OK, Msg.resetLinkSent],
    "Email",
    result,
    res,
    "object"
  );
});

export const renderResetPasswordPage = async (req, res) => {
  const { token } = req.params;

  return res.render("reset-password", {
    token,
    error: null,
  });
};

export const resetPassword = async (req, res) => {
  try {
    await AuthService.resetPassword(req.body);

    return res.render("reset-password-success");
  } catch (error) {
    return res.render("reset-password", {
      token: req.body.token,
      error: error.message || "Something went wrong",
    });
  }
};