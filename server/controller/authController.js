const User = require("../models/User");
const { sendOTPEmail } = require("../utils/email.js");
const Otp = require("../models/OTP.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// register user
exports.registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide all the required fields" });
  }

  let userExist = await User.findOne({ email });
  if (userExist) {
    return res.status(400).json({ message: "User already exists" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  try {
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "user",
      isVerified: false,
    });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`OTP for ${email} is ${otp}`);
    await Otp.create({ email, otp, action: "account_verification" });
    await sendOTPEmail(email, otp, "account_verification");

    res.status(201).json({
      message:
        "User registered successfully, Please check your email for OPT to verify your email",
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ message: "Error registering user" });
  }
};

// login user

exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide all the required fields" });
  }
  let userExist = await User.findOne({ email });
  if (!userExist) {
    return res.status(400).json({ message: "User not found" });
  }

  const isPasswordValid = await bcrypt.compare(password, userExist.password);
  if (!isPasswordValid) {
    return res.status(400).json({ message: "Invalid password" });
  }
  if (!userExist.isVerified && userExist.role === "user") {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`OTP for ${email} is ${otp}`);
    await Otp.deleteMany({ email, action: "account_verification" });
    await Otp.create({ email, otp, action: "account_verification" });
    await sendOTPEmail(email, otp, "account_verification");
    return res.status(400).json({
      message:
        "User not verified , Please verify your email by entering the OTP sent to your email",
    });
  }

  res.json({
    message: "User logged in successfully",
    _id: userExist._id,
    name: userExist.name,
    email: userExist.email,
    role: userExist.role,
    token: generateToken(userExist._id, userExist.role),
  });
};

// verify otp

exports.verifyOtp = async (req, res) => {
  const { email, otp, action } = req.body;
  if (!email || !otp) {
    return res
      .status(400)
      .json({ message: "Please provide all the required fields" });
  }
  const otpRecord = await Otp.findOne({
    email,
    otp,
    action: "account_verification",
  });
  if (!otpRecord) {
    return res.status(400).json({ message: "Invalid OTP" });
  }
  const user = await User.findOneAndUpdate({ email }, { isVerified: true });
  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }
  await Otp.deleteMany({ email, otp, action: "account_verification" });
  res.json({
    message: "User verified successfully",
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id, user.role),
  });
};
