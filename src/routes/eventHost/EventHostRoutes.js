import express from "express";
import {
  registerEventHost,
  loginEventHost,
  logoutEventHost,
  getEventHostProfile,
} from "../../controllers/eventHost/EventHostAuthController.js";
import { protectHost } from "../../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @openapi
 * tags:
 *   - name: EventHostAuth
 *     description: Authentication and profile endpoints for Event Hosts (independent account system).
 */

/**
 * @openapi
 * /host/auth/register:
 *   post:
 *     tags:
 *       - EventHostAuth
 *     summary: Register a new event host
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Live Events Co.
 *               email:
 *                 type: string
 *                 example: contact@liveevents.com
 *               password:
 *                 type: string
 *                 example: SecureHost123!
 *               organizationName:
 *                 type: string
 *                 example: Live Events International
 *               phoneNumber:
 *                 type: string
 *                 example: "+1234567890"
 *               bio:
 *                 type: string
 *                 example: Premier concert and festival organizer.
 *     responses:
 *       201:
 *         description: Event host registered successfully
 *       400:
 *         description: Validation error or account already exists
 */
router.post("/register", registerEventHost);

/**
 * @openapi
 * /host/auth/login:
 *   post:
 *     tags:
 *       - EventHostAuth
 *     summary: Login an event host
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: contact@liveevents.com
 *               password:
 *                 type: string
 *                 example: SecureHost123!
 *     responses:
 *       200:
 *         description: Event host logged in successfully
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", loginEventHost);

/**
 * @openapi
 * /host/auth/logout:
 *   post:
 *     tags:
 *       - EventHostAuth
 *     summary: Logout event host and clear hostToken cookie
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post("/logout", protectHost, logoutEventHost);

/**
 * @openapi
 * /host/auth/me:
 *   get:
 *     tags:
 *       - EventHostAuth
 *     summary: Get current logged-in event host profile
 *     responses:
 *       200:
 *         description: Current event host profile retrieved
 *       401:
 *         description: Unauthorized
 */
router.get("/me", protectHost, getEventHostProfile);

export default router;
