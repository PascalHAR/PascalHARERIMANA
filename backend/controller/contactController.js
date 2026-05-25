const db = require("../config/db");
const transporter = require("../config/mailer");
const fs = require("fs");
const path = require("path");

exports.sendMessage = async (req, res) => {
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

    const templatePath = path.join(
      __dirname,
      "../EmailTemplate/NewMessage.html",
    );
    let htmlTemplate = fs.readFileSync(templatePath, "utf-8");

    // replace placeholders
    htmlTemplate = htmlTemplate
      .replace(/{{name}}/g, name)
      .replace(/{{email}}/g, email)
      .replace(/{{subject}}/g, subject || "No Subject")
      .replace(/{{message}}/g, message);

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.OWNER_EMAIL,
      subject: subject || "New Contact Message",
      html: htmlTemplate,
    });

    // 3. Load confirmation template
    let template = fs.readFileSync(
      path.join(__dirname, "../EmailTemplate/EmailTemplate.html"),
      "utf8",
    );

    // Replace dynamic values
    template = template.replace("{{name}}", name);

    // 4. Send confirmation email to USER
    await transporter.sendMail({
      from: `"Pascal HARERIMANA" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Message Received ✓",
      html: template,
    });

    res.status(200).json({ msg: "Message sent successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
};
