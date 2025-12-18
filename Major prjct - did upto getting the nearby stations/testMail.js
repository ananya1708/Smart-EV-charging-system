const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendTest() {
  try {
    await transporter.verify();
    console.log("Transporter verified ✅");

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // send to yourself for testing
      subject: "Test Email",
      text: "This is a test email from Node.js",
    });

    console.log("Email sent successfully:", info.response);
  } catch (err) {
    console.error("Test email failed:", err);
  }
}

sendTest();
