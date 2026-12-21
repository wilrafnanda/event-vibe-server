import express from "express";
import { createCategory, getCategories } from "../../controllers/category/CategoryController.js";
import { admin, protect } from "../../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @openapi
 * tags:
 *   - name: Categories
 *     description: Category management endpoints.
 *
 * components:
 *   schemas:
 *     Category:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64f1c2e8a3b5c9d1e2f3a4b5"
 *         name:
 *           type: string
 *           example: "Music"
 *         slug:
 *           type: string
 *           example: "music"
 *         icon:
 *           type: string
 *           example: "🎵"
 *         color:
 *           type: string
 *           example: "#3B82F6"
 *         isActive:
 *           type: boolean
 *           example: true
 *         order:
 *           type: integer
 *           example: 0
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     CreateCategoryRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           example: "Music"
 *         slug:
 *           type: string
 *           example: "music"
 *           description: Optional; generated from name when omitted.
 *         icon:
 *           type: string
 *           example: "🎵"
 *         color:
 *           type: string
 *           example: "#3B82F6"
 *         isActive:
 *           type: boolean
 *           example: true
 *         order:
 *           type: integer
 *           example: 0
 */

/**
 * @openapi
 * /categories:
 *   post:
 *     tags:
 *       - Categories
 *     summary: Create a category
 *     description: Creates a category. Requires an authenticated administrator.
 *     operationId: createCategory
 *     security:
 *       - CookieAuth: []
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCategoryRequest'
 *     responses:
 *       '201':
 *         description: Category created successfully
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
 *                   example: "Category created successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Category'
 *       '400':
 *         description: Invalid category data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       '401':
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedResponse'
 *       '403':
 *         description: Authenticated but not an administrator
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ForbiddenResponse'
 *       '409':
 *         description: Name or slug already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '500':
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InternalServerErrorResponse'
 *
 *   get:
 *     tags:
 *       - Categories
 *     summary: Get all categories
 *     description: Returns all categories sorted by display order, then name.
 *     operationId: getCategories
 *     responses:
 *       '200':
 *         description: Categories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Category'
 *       '500':
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InternalServerErrorResponse'
 */
router.post("/", protect, admin, createCategory);
router.get("/", getCategories);

export default router;
