const db = require("../config/db");
const transporter = require("../config/mailer");
const fs = require("fs");
const path = require("path");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ msg: "All required fields needed" });
    }

    // 1. Save to MySQL
    await db.query(
      "INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name, email, subject, message],
    );

    // 2. Load admin email template
    const adminTemplatePath = path.join(
      process.cwd(),
      "EmailTemplate/NewMessage.html",
    );

    let htmlTemplate = fs.readFileSync(adminTemplatePath, "utf-8");

    htmlTemplate = htmlTemplate
      .replace(/{{name}}/g, name)
      .replace(/{{email}}/g, email)
      .replace(/{{subject}}/g, subject || "No Subject")
      .replace(/{{message}}/g, message);

    // 3. Send email to YOU
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.OWNER_EMAIL,
      subject: subject || "New Contact Message",
      html: htmlTemplate,
    });

    // 4. Load user confirmation email
    let userTemplate = fs.readFileSync(
      path.join(process.cwd(), "EmailTemplate/EmailTemplate.html"),
      "utf-8",
    );

    userTemplate = userTemplate.replace(/{{name}}/g, name);

    // 5. Send confirmation email to user
    await transporter.sendMail({
      from: `"Pascal HARERIMANA" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Message Received ✓",
      html: userTemplate,
    });

    return res.status(200).json({ msg: "Message sent successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ msg: "Server error" });
  }
};
