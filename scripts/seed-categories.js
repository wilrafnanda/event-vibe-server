// scripts/seed-categories.js
import mongoose from "mongoose";
import dotenv from "dotenv";
import Category from "../src/models/categoriesModel.js";

dotenv.config();

const categories = [
  { name: "Balls", color: "#8B5CF6", order: 1 },
  { name: "Brunch", color: "#F59E0B", order: 2 },
  { name: "Club nights", color: "#EC4899", order: 3 },
  { name: "Comedy shows", color: "#EF4444", order: 4 },
  { name: "Concerts and gigs", color: "#8B5CF6", order: 5 },
  { name: "Conferences", color: "#3B82F6", order: 6 },
  { name: "Conventions", slug: "conventions", color: "#6366F1", order: 7 },
  { name: "Courses and workshops", color: "#10B981", order: 8 },
  { name: "Cultural events", color: "#F59E0B", order: 9 },
  { name: "Fashion shows", color: "#EC4899", order: 10 },
  { name: "Festivals",  color: "#8B5CF6", order: 11 },
  { name: "Food and drink events",  color: "#EF4444", order: 12 },
  { name: "Freshers week",  color: "#6366F1", order: 13 },
  { name: "Lectures and talks",  color: "#3B82F6", order: 14 },
  { name: "Networking events",color: "#10B981", order: 15 },
  { name: "Pub events",color: "#F59E0B", order: 16 },
  { name: "Sports and fitness", color: "#10B981", order: 17 },
  { name: "Workouts and dance classes", color: "#EC4899", order: 18 },
];

async function seed() {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/event-vibe"
    );
    await Category.insertMany(categories, { ordered: false });
    console.log("Categories seeded!");
  } catch (error) {
    console.error("Category seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();