const express = require("express");
const router = express.Router();

const shiftController = require("../controllers/shift");

const isAuth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

/**
 * @openapi
 * /shifts:
 *   get:
 *     summary: Get shifts
 *     description: Returns today's and future shifts by default. Use history=true to retrieve all shifts.
 *     tags:
 *       - Shifts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by shift date.
 *         example: "2026-08-10"
 *       - in: query
 *         name: shiftType
 *         schema:
 *           type: string
 *           enum:
 *             - morning
 *             - evening
 *             - night
 *         description: Filter by shift type.
 *       - in: query
 *         name: history
 *         schema:
 *           type: boolean
 *         description: Return past shifts too.
 *         example: false
 *     responses:
 *       200:
 *         description: Shifts fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/shifts", isAuth, shiftController.getShifts);

/**
 * @openapi
 * /assignment:
 *   post:
 *     summary: Assign users to a shift
 *     description: Assign one or more users to a shift.
 *     tags:
 *       - Assignments
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shiftId
 *               - userIds
 *             properties:
 *               shiftId:
 *                 type: string
 *                 example: "6891bc52fdd5c0d6c5f1d120"
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - "6891bc52fdd5c0d6c5f1d101"
 *                   - "6891bc52fdd5c0d6c5f1d102"
 *     responses:
 *       201:
 *         description: Assignment created successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       500:
 *         description: Internal server error
 */
router.post("/assignment", isAuth, isAdmin, shiftController.assignShift);

/**
 * @openapi
 * /my-shifts:
 *   get:
 *     summary: Get my shifts
 *     description: Returns assignments for the authenticated user.
 *     tags:
 *       - Assignments
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assignments fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/my-shifts", isAuth, shiftController.myShifts);

/**
 * @openapi
 * /assignments:
 *   get:
 *     summary: Get all assignments
 *     description: Returns all current shift assignments.
 *     tags:
 *       - Assignments
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assignments fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/assignments", isAuth, shiftController.getAssignment);

/**
 * @openapi
 * /assignment/{assignmentId}:
 *   put:
 *     summary: Update assignment
 *     description: Update users assigned to a shift.
 *     tags:
 *       - Assignments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userIds
 *             properties:
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - "6891bc52fdd5c0d6c5f1d101"
 *                   - "6891bc52fdd5c0d6c5f1d102"
 *     responses:
 *       200:
 *         description: Assignment updated successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Assignment not found
 *       500:
 *         description: Internal server error
 */
router.put(
  "/assignment/:assignmentId",
  isAuth,
  isAdmin,
  shiftController.updateAssignment
);

module.exports = router;