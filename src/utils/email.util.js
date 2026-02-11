import path from "path";
import { readFile } from "fs/promises";
import handlebars from "handlebars";
import sgMail from "@sendgrid/mail";
import nodemailer from "nodemailer";
import Msg from "./messages.util.js";
import { env } from "../config/env.js";
import { smtpConfig, __dirname, LOGO_URL, SENDGRID_API_KEY, FROM_EMAIL, API_URL, SENDGRID_API_KEY_HELLO, FROM_EMAIL_HELLO } from '../constants.js';


handlebars.registerHelper("eq", (a, b) => a === b);

/* =========================================================
   🔴 SMTP TRANSPORTER (OPTIONAL / FALLBACK) (CURRENT ACTIVE)
========================================================= */


const smtpTransporter = nodemailer.createTransport({
  host: smtpConfig.SMTP_HOST,
  port: smtpConfig.SMTP_PORT || 587,
  secure: false, // true only for 465
  auth: {
    user: smtpConfig.EMAIL_USER,
    pass: smtpConfig.EMAIL_PASS,
  },
  requireTLS: true,
  connectionTimeout: 10000,
});

// Optional: SMTP connection test
smtpTransporter.verify((error, success) => {
  if (error) {
    console.error("❌ SMTP Connection Error:", error);
  } else {
    console.log("✅ SMTP Server Ready");
  }
});


// 🔴 SMTP EMAIL SENDER (COMPLETE)
const sendEmail = async ({ to, subject, html, from }) => {
  try {
    const mailOptions = {
      from,
      to,
      subject,
      html,
    };

    await smtpTransporter.sendMail(mailOptions);
    console.log(`📧 SMTP email sent → ${to}`);
  } catch (error) {
    console.error("❌ SMTP send error:", error);
    throw new Error(Msg.errorToSendingEmail);
  }
};

/* =========================================================
   🟢 SENDGRID EMAIL SENDER (CURRENT INACTIVE)
========================================================= */

// const sendEmail = async ({ to, subject, html, useAccount = "default" }) => {
//   const apiKey =
//     useAccount === "hello"
//       ? env.SENDGRID_API_KEY_HELLO
//       : env.SENDGRID_API_KEY;

//   const fromEmail =
//     useAccount === "hello"
//       ? env.FROM_EMAIL_HELLO
//       : env.FROM_EMAIL;

//   sgMail.setApiKey(apiKey);

//   const msg = {
//     to,
//     from: fromEmail,
//     subject,
//     html,
//   };

//   try {
//     await sgMail.send(msg);
//     console.log(`📧 Email sent → ${to} (${useAccount})`);
//   } catch (error) {
//     console.error(
//       "❌ SendGrid Error:",
//       error?.response?.body || error.message
//     );
//     throw new Error(Msg.errorToSendingEmail);
//   }
// };

/* =========================================================
   📩 OTP VERIFICATION EMAIL
========================================================= */

export const sendOtpVerificationEmail = async ({ email, otp }) => {
  try {
     const context = {
      logo_url: env.LOGO_URL,
      email_title: Msg.accountActivate,
      heading: Msg.confirmYourEmailAddress,
      message: Msg.verifiedMessage,
      verification_code: otp,

      // ✅ FIXED HERE
      company_name: env.APP_NAME,

      support_url: "#",
      support_text: "We are here to help you out",
    };

    const templatePath = path.join(
      process.cwd(),
      "src",
      "views",
      "otp_mail_template.handlebars"
    );

    const source = await readFile(templatePath, "utf-8");
    const template = handlebars.compile(source);
    const html = template(context);

    await sendEmail({
      to: email,
      subject: Msg.otpVerification,
      html,
      useAccount: "hello",
    });
  } catch (error) {
    console.error("❌ Error sending OTP email:", error);
    throw new Error(Msg.errorToSendingEmail);
  }
};


export const sendForgotPasswordEmail = async ({ email, otp }) => {
  const context = {
    logo_url: env.LOGO_URL,
    email_title: Msg.resetPasswordTitle,
    heading: Msg.resetPasswordHeading,
    message: Msg.resetPasswordMessage,
    verification_code: otp,
    company_name: env.APP_NAME,
    support_url: "#",
    support_text: "We are here to help you out",
  };

  const templatePath = path.join(
    process.cwd(),
    "src",
    "views",
    "otp_mail_template.handlebars"
  );

  const source = await readFile(templatePath, "utf-8");
  const template = handlebars.compile(source);
  const html = template(context);

  await sendEmail({
    to: email,
    subject: Msg.resetPasswordSubject,
    html,
    useAccount: "hello",
  });
};


/**
 * Send Forgot Password Reset Link Email
 */
export const sendForgotPasswordLinkEmail = async ({ email, resetLink }) => {
  try {
    const context = {
      logo_url: env.LOGO_URL,
      email_title: Msg.resetPasswordTitle,
      heading: Msg.resetPasswordHeading,
      message: Msg.resetPasswordMessage,
      reset_link: resetLink,
      company_name: env.APP_NAME, // CTI Talk
      support_url: "#",
      support_text: "We are here to help you out",
    };

    const templatePath = path.join(
      process.cwd(),
      "src",
      "views",
      "forgot_password_template.handlebars"
    );

    const source = await readFile(templatePath, "utf-8");
    const template = handlebars.compile(source);
    const html = template(context);

    await sendEmail({
      to: email,
      subject: Msg.resetPasswordSubject,
      html,
      useAccount: "hello",
    });

    console.log(`📧 Forgot password email sent → ${email}`);
  } catch (error) {
    console.error("❌ Error sending forgot password email:", error);
    throw new Error(Msg.errorToSendingEmail);
  }
};