require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/nosql_lab";

const seedDB = async () => {
  try {
    await mongoose.connect(mongoURI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing users
    await User.deleteMany({});
    console.log("Cleared existing users.");

    // Create Admin User
    const admin = new User({
      name: "Administrator",
      email: "admin@lab.com",
      password: "admin123", // Lab only: Plain text
      role: "admin",
    });

    await admin.save();
    console.log("Admin user created: admin@lab.com / admin123");

    // Create Normal User
    const user = new User({
      name: "Normal User",
      email: "user@lab.com",
      password: "user123", // Lab only: Plain text
      role: "user",
    });

    await user.save();
    console.log("Normal user created: user@lab.com / user123");

    console.log("Seeding completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
};

seedDB();
