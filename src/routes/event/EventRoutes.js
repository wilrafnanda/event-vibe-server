import express from "express";
import { createEvent, hostEvents } from "../../controllers/event/EventController.js";
import {
  getEventById,
  getPublicEvents,
} from "../../controllers/event/get_public_Events.js";
import { protectHost } from "../../middleware/authMiddleware.js";
import upload from "../../middleware/multer.js";

const router = express.Router();

const handleImageUpload = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (!error) {
      return next();
    }

    console.error("Image upload error:", error);
    console.error(JSON.stringify({
      name: error.name,
      message: error.message,
      code: error.code,
      field: error.field,
      storageErrors: error.storageErrors,
    }, null, 2));

    // The client closed the connection while Multer was reading the file.
    if (req.aborted || req.destroyed || error.message === "Request aborted") {
      return;
    }

    return res.status(error.http_code === 401 || error.http_code === 403 ? 502 : 400).json({
      success: false,
      message: error.message || "Image upload failed",
    });
  });
};

/**
 * @openapi
 * tags:
 *   - name: Events
 *     description: Event creation and management endpoints.
 *
 * components:
 *   schemas:
 *     EventHost:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "664f1a2b3c4d5e6f7a8b9c0d"
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           example: "john@example.com"
 *         organizationName:
 *           type: string
 *           example: "Vibe Events Ltd"
 *
 *     Event:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "664f1a2b3c4d5e6f7a8b9c0e"
 *         host:
 *           $ref: '#/components/schemas/EventHost'
 *         eventName:
 *           type: string
 *           example: "Afrobeats Summer Fest"
 *         description:
 *           type: string
 *           example: "A night of great music and vibes"
 *         category:
 *           type: string
 *           example: "Music"
 *         price:
 *           type: string
 *           example: "Free"
 *         image:
 *           type: string
 *           example: "https://res.cloudinary.com/demo/image/upload/sample.jpg"
 *         location:
 *           type: string
 *           example: "Lagos, Nigeria"
 *         startDate:
 *           type: string
 *           format: date-time
 *           example: "2026-10-01T18:00:00.000Z"
 *         endDate:
 *           type: string
 *           format: date-time
 *           example: "2026-10-01T23:00:00.000Z"
 *         status:
 *           type: string
 *           enum: [upcoming, completed, cancelled]
 *           example: "upcoming"
 *         reviewedByAdmin:
 *           type: boolean
 *           example: false
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     Pagination:
 *       type: object
 *       properties:
 *         total:
 *           type: integer
 *           example: 42
 *         page:
 *           type: integer
 *           example: 1
 *         limit:
 *           type: integer
 *           example: 20
 *         totalPages:
 *           type: integer
 *           example: 5
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Internal server error"
 */

// ─────────────────────────────────────────────
// PUBLIC ROUTES (no auth required)
// ─────────────────────────────────────────────

/**
 * @openapi
 * /events/public:
 *   get:
 *     tags:
 *       - Events
 *     summary: Search public events
 *     description: >
 *       Returns a paginated list of upcoming
 *       events sorted by most recently created. No authentication required.
 *       Use the query parameters below to filter the results.
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *           minimum: 1
 *         description: Page number (1-indexed, positive integer)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           minimum: 1
 *           maximum: 50
 *         description: Number of events per page (max 50)
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           example: Music
 *         description: Filter by an exact category name, ignoring case
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: summer fest
 *         description: >
 *           Case-insensitive partial match against event name or category.
 *           Event names beginning with the search text are included.
 *     responses:
 *       200:
 *         description: Paginated list of matching upcoming public events
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Public events fetched successfully"
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *       400:
 *         description: Page or limit is not a positive integer
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/public", getPublicEvents);

/**
 * @openapi
 * /events/{id}:
 *   get:
 *     tags:
 *       - Events
 *     summary: Get an event by ID
 *     description: Returns a single event and its host details.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the event
 *     responses:
 *       200:
 *         description: Event fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Event fetched successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Invalid event ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/:id", getEventById);

// ─────────────────────────────────────────────
// PROTECTED ROUTES (host auth required)
// ─────────────────────────────────────────────

/**
 * @openapi
 * /events/hostEvents:
 *   get:
 *     tags:
 *       - Events
 *     summary: Get all events belonging to the logged-in host
 *     description: >
 *       Returns all events created by the currently authenticated host,
 *       sorted by most recently created. Requires a valid host session
 *       cookie or Bearer token.
 *     security:
 *       - CookieAuth: []
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of events belonging to the authenticated host
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Events fetched successfully"
 *                 count:
 *                   type: integer
 *                   example: 5
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Event'
 *       400:
 *         description: Host ID missing
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized — host token missing or invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/hostEvents", protectHost, hostEvents);

/**
 * @openapi
 * /events/create-events:
 *   post:
 *     tags:
 *       - Events
 *     summary: Create a new event
 *     description: >
 *       Creates a new event with optional image upload to Cloudinary.
 *       Requires multipart/form-data. The host is inferred from the
 *       authenticated session — no need to pass host ID in the body.
 *     security:
 *       - CookieAuth: []
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - eventName
 *               - category
 *               - startDate
 *               - endDate
 *             properties:
 *               eventName:
 *                 type: string
 *                 example: "Afrobeats Summer Fest"
 *               description:
 *                 type: string
 *                 example: "A night of great music and vibes"
 *               category:
 *                 type: string
 *                 example: "Music"
 *               price:
 *                 type: string
 *                 example: "Free"
 *               location:
 *                 type: string
 *                 example: "Lagos, Nigeria"
 *               startDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-10-01T18:00:00.000Z"
 *               endDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-10-01T23:00:00.000Z"
 *               status:
 *                 type: string
 *                 enum: [upcoming, completed, cancelled]
 *                 default: upcoming
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Event banner image (optional)
 *     responses:
 *       201:
 *         description: Event created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Event created successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Event'
 *       400:
 *         description: Validation error — missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized — host token missing or invalid
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/create-events", protectHost, handleImageUpload, createEvent);

export default router;
