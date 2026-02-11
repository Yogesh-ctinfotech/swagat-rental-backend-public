import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { withTransaction } from "../../utils/withTransaction.js";
import { ApiError } from "../../utils/api.util.js";
import STATUS_CODES from "../../constants/statusCodes.js";
import Msg from "../../utils/messages.util.js";
import * as AuthModel from "./auth.model.js";
import { sendForgotPasswordEmail, sendForgotPasswordLinkEmail, sendOtpVerificationEmail } from "../../utils/email.util.js";
import { comparePassword, hashPassword } from "../../utils/password.utils.js";
import { APP_URL, JWT_EXPIRY, JWT_SECRET } from "../../constants.js";
import { generateResetToken } from "../../utils/token.util.js";

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const registerUser = async (payload) => {
  return withTransaction(async (conn) => {
    // 🔍 Email already exists?
    const emailExists = await AuthModel.getUserByEmail(conn, payload.email);
    if (emailExists) {
      throw new ApiError(
        [STATUS_CODES.BAD_REQUEST, Msg.emailAlreadyExists]
      );
    }

    // 🔍 Username already exists?
    const usernameExists = await AuthModel.getUserByUsername(
      conn,
      payload.username
    );
    if (usernameExists) {
      throw new ApiError(
        [STATUS_CODES.CONFLICT, Msg.usernameAlreadyExists]
      );
    }

    // 🔐 Password hash
    const hashedPassword = await hashPassword(payload.password);

    // 🔢 OTP
    const otp = generateOtp();

    const userData = {
      first_name: payload.first_name,
      last_name: payload.last_name || null,
      full_name: `${payload.first_name} ${payload.last_name || ""}`.trim(),
      username: payload.username,
      email: payload.email,
      password: hashedPassword,
      email_otp: otp,
      is_verified: 0,
      role: "user",
    };

    // 🧾 Insert user
    const userId = await AuthModel.createUser(conn, userData);

    // 📧 Send OTP email
    await sendOtpVerificationEmail({
      email: payload.email,
      otp,
    });

    return {
      id: userId,
      email: payload.email,
      username: payload.username,
    };
  });
};


export const verifyEmailOtp = async ({ email, otp }) => {
  return withTransaction(async (conn) => {
    const user = await AuthModel.getUserForEmailVerification(conn, email);

    if (!user) {
      throw new ApiError(
        [STATUS_CODES.NOT_FOUND, Msg.userNotFound]
      );
    }

    if (user.is_verified) {
      throw new ApiError(
        [STATUS_CODES.BAD_REQUEST, Msg.emailAlreadyVerified]
      );
    }

    if (!user.email_otp || user.email_otp !== otp) {
      throw new ApiError(
        [STATUS_CODES.BAD_REQUEST, Msg.invalidOtp]
      );
    }

    await AuthModel.markEmailVerified(conn, user.id);

    return {
      email,
      is_verified: true,
    };
  });
};

export const resendEmailOtp = async (email) => {
  return withTransaction(async (conn) => {
    const user = await AuthModel.getUserForEmailVerification(conn, email);

    if (!user) {
      throw new ApiError(
        [STATUS_CODES.NOT_FOUND, Msg.userNotFound]
      );
    }

    if (user.is_verified) {
      throw new ApiError(
        [STATUS_CODES.BAD_REQUEST, Msg.emailAlreadyVerified]
      );
    }

    const newOtp = generateOtp();

    await AuthModel.updateEmailOtp(conn, user.id, newOtp);

    await sendOtpVerificationEmail({
      email,
      otp: newOtp,
    });

    return {
      email,
    };
  });
};


export const loginUser = async ({ email, password }) => {
  return withTransaction(async (conn) => {
    const user = await AuthModel.getUserForLogin(conn, email);

    if (!user) {
      throw new ApiError(
        [STATUS_CODES.UNAUTHORIZED, Msg.invalidCredentials]
      );
    }

    if (user.is_deleted) {
      throw new ApiError(
        [STATUS_CODES.NOT_FOUND, Msg.accountNotFound]
      );
    }

    if (user.is_disabled) {
      throw new ApiError(
        [STATUS_CODES.FORBIDDEN, Msg.accountDisabled]
      );
    }

    if (!user.is_verified) {
      throw new ApiError(
        [STATUS_CODES.FORBIDDEN, Msg.emailNotVerified]
      );
    }

    const isPasswordMatch = await comparePassword(password, user.password);
    if (!isPasswordMatch) {
      throw new ApiError(
        [STATUS_CODES.UNAUTHORIZED, Msg.invalidCredentials]
      );
    }

    const tokenPayload = {
      user_id: user.id,
      role: user.role,
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, {
      expiresIn: JWT_EXPIRY || "7d",
    });

    return {
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        username: user.username,
        role: user.role,
        is_verified:user.is_verified,
        is_disabled: user.is_disabled
      },
    };
  });
};


export const forgotPassword = async (email) => {
  return withTransaction(async (conn) => {
    const user = await AuthModel.getUserByEmail(conn, email);

    if (!user) {
      // Security: same response even if user not found
      return { email };
    }

    const { token, hashedToken } = generateResetToken();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await AuthModel.saveForgotToken(
      conn,
      user.id,
      hashedToken,
      expiresAt
    );

    const resetLink = `${APP_URL}/api/auth/reset-password/${token}`;

    await sendForgotPasswordLinkEmail({
      email,
      resetLink,
    });

    return { email };
  });
};

export const resetPassword = async ({ token, password }) => {
  return withTransaction(async (conn) => {
    // const hashedToken = crypto
    //   .createHash("sha256")
    //   .update(token)
    //   .digest("hex");

  const { token, hashedToken } = generateResetToken();

    const user = await AuthModel.findUserByResetToken(conn, hashedToken);

    if (!user || new Date(user.forgot_code_expires_at) < new Date()) {
      throw new ApiError([400, Msg.resetLinkExpired]);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await AuthModel.updatePasswordAfterReset(
      conn,
      user.id,
      hashedPassword
    );
  });
};