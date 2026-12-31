/**
 * Update (or create) the admin account from environment variables.
 *
 * Usage:
 *   node --env-file=.env.production.local scripts/set-admin.mjs
 *
 * Reads MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD. If the target email does
 * not exist yet, the existing seeded admin account (admin@channapellet.com, or
 * the first admin found) is renamed and updated, so old credentials stop
 * working. The password is hashed with bcrypt before it is stored.
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const LEGACY_ADMIN_EMAIL = "admin@channapellet.com";

if (!uri) {
  console.error("MONGODB_URI is not configured.");
  process.exit(1);
}
if (!/^\S+@\S+\.\S+$/.test(email)) {
  console.error("ADMIN_EMAIL must be a valid email address.");
  process.exit(1);
}
if (password.length < 8) {
  console.error("ADMIN_PASSWORD must be at least 8 characters long.");
  process.exit(1);
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  const users = mongoose.connection.collection("users");
  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date();

  const target = await users.findOne({ email });
  if (target) {
    await users.updateOne(
      { _id: target._id },
      { $set: { password: passwordHash, role: "admin", updatedAt: now } }
    );
    console.log(`Updated admin account: ${email}`);
  } else {
    const legacy =
      (await users.findOne({ email: LEGACY_ADMIN_EMAIL, role: "admin" })) ||
      (await users.findOne({ role: "admin" }));
    if (legacy) {
      await users.updateOne(
        { _id: legacy._id },
        { $set: { email, password: passwordHash, role: "admin", updatedAt: now } }
      );
      console.log(`Updated admin account: ${legacy.email} -> ${email}`);
    } else {
      await users.insertOne({
        name: "Admin",
        email,
        phone: "",
        password: passwordHash,
        role: "admin",
        createdAt: now,
        updatedAt: now,
      });
      console.log(`Created admin account: ${email}`);
    }
  }

  await mongoose.disconnect();
} catch (error) {
  console.error("Failed to update admin account:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
