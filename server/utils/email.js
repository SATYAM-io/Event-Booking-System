const nodemailer = require("nodemailer");

const dotenv = require("dotenv");
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendOtpEmail = async (email, otp, type) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: "OTP for EventBooking",
      text: `Your OTP is ${otp}`,
      html: `<p>Your OTP is ${otp}</p>`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent successfully to ${email} for ${type}`);

  } catch (error) {
    console.log(
      `error sendig otp email to ${email} for ${type} ${JSON.stringify(error)}`,
    );

  }
};
