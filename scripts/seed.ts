import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Load .env.local if present
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

import { Product } from "../src/models/Product";
import { User } from "../src/models/User";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const productsPath = path.resolve(process.cwd(), "scripts/product.json");
  const rawProducts = JSON.parse(fs.readFileSync(productsPath, "utf-8"));

  let insertedCount = 0;
  for (const item of rawProducts) {
    const existing = await Product.findOne({ name: item.name });
    if (!existing) {
      await Product.create({
        ...item,
        isActive: true,
        rating: 0,
        numReviews: 0,
      });
      insertedCount++;
    }
  }
  console.log(`Seeded ${insertedCount} new products (total dataset: ${rawProducts.length})`);

  // Seed Admin User
  const adminEmail = "admin@novamart.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@123", 12);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log(`Created admin user: ${adminEmail} / Admin@123`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // Seed Demo Customer
  const userEmail = "customer@novamart.com";
  const existingCustomer = await User.findOne({ email: userEmail });
  if (!existingCustomer) {
    const hashedPassword = await bcrypt.hash("Customer@123", 12);
    await User.create({
      name: "Demo Customer",
      email: userEmail,
      password: hashedPassword,
      role: "USER",
    });
    console.log(`Created demo customer: ${userEmail} / Customer@123`);
  }

  await mongoose.disconnect();
  console.log("Seed complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
