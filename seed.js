require('dotenv').config();
const mongoose = require("mongoose");
const Measurement = require("./models/Measurement");
const data = require("./measurements_500.json");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    await Measurement.insertMany(data);
    console.log("500 documents inserted");

    process.exit(0);
  } catch (err) {
    console.error("error:", err);
    process.exit(1);
  }
}

seed();
