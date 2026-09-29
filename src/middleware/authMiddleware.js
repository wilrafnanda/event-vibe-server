import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import EventHost from "../models/eventHostModel.js";

dotenv.config();

// Express Backend Middleware for Protected Routes
export const protect = async (req, res, next) => {
  try {
    // 1. Get token directly from incoming cookies (with fallback to Authorization header)
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ message: "No token provided, authorization denied" });
    }

    // 2. Verify the token using JWT Secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "default_jwt_secret");

   
    req.userId = decoded.id
    
    next(); // Pass control to the next function (the Controller)
  } catch (error) {
    console.error("Auth error:", error.message);
    res.status(401).json({ message: "Not authorized" });
  }
};

// 2. Second middleware: Checks if user is an Admin
export const admin = async (req, res, next) => {
  try {
    const user = req.user || (req.userId ? await User.findById(req.userId).select("role") : null);
    if (user && user.role?.toLowerCase() === "admin") {
      req.user = user;
      next(); // User is admin, proceed to the controller
    } else {
      res.status(403).json({ message: "Not authorized as admin" });
    }
  } catch (error) {
    console.error("Admin check error:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// 3. Middleware for Event Host Protected Routes
export const protectHost = async (req, res, next) => {
  try {
    // 1. Get hostToken directly from cookies (with fallback to Authorization header)
    const token = req.cookies?.hostToken || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "No host token provided, authorization denied" });
    }

    // 2. Verify token
    const secret = process.env.JWT_HOST_SECRET || process.env.JWT_SECRET || "default_host_jwt_secret";
    const decoded = jwt.verify(token, secret);

    const hostId = decoded.hostId || decoded.id;
    if (!hostId) {
      return res.status(401).json({ success: false, message: "Invalid host token" });
    }

    // 3. Check if event host exists
    const host = await EventHost.findById(hostId).select("-password");
    if (!host) {
      return res.status(401).json({ success: false, message: "Event host not found or unauthorized" });
    }

    req.hostId = hostId;
    req.eventHost = host;

    next();
  } catch (error) {
    console.error("Host auth error:", error.message);
    res.status(401).json({ success: false, message: "Not authorized as event host" });
  }
};