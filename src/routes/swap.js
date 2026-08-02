const express = require("express");
const router = express.Router();

const swapController = require("../controllers/swap");

const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

/**
 * @openapi
 * /swap/request:
 *   post:
 *     summary: Create swap request
 *     description: Create a public or private shift swap request.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fromAssignmentId
 *               - toAssignmentId
 *             properties:
 *               fromAssignmentId:
 *                 type: string
 *                 example: "6891bc52fdd5c0d6c5f1d111"
 *               toAssignmentId:
 *                 type: string
 *                 example: "6891bc52fdd5c0d6c5f1d112"
 *               targetUser:
 *                 type: string
 *                 description: Required only for private requests.
 *                 example: "6891bc52fdd5c0d6c5f1d113"
 *               isPublic:
 *                 type: boolean
 *                 example: false
 *               note:
 *                 type: string
 *                 example: I have an emergency tomorrow.
 *     responses:
 *       201:
 *         description: Swap request created successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Assignment not found
 *       409:
 *         description: Duplicate request
 *       500:
 *         description: Internal server error
 */
router.post("/request", auth, swapController.createRequest);

/**
 * @openapi
 * /swap/{id}/user-decision:
 *   patch:
 *     summary: User decision
 *     description: Target user accepts or rejects the swap request.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - action
 *             properties:
 *               action:
 *                 type: string
 *                 enum:
 *                   - accepted
 *                   - rejected
 *     responses:
 *       200:
 *         description: Decision saved successfully
 *       400:
 *         description: Invalid action
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not allowed
 *       404:
 *         description: Swap request not found
 */
router.patch("/:id/user-decision", auth, swapController.userDecision);

/**
 * @openapi
 * /swap/{id}/admin-decision:
 *   patch:
 *     summary: Admin decision
 *     description: Final approval or rejection by admin.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - action
 *             properties:
 *               action:
 *                 type: string
 *                 enum:
 *                   - approved
 *                   - rejected
 *     responses:
 *       200:
 *         description: Swap processed successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Swap request not found
 */
router.patch(
  "/:id/admin-decision",
  auth,
  isAdmin,
  swapController.adminDecision
);

/**
 * @openapi
 * /swap/public:
 *   get:
 *     summary: Get public swap requests
 *     description: Returns all public swap requests waiting for a user.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Public requests fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/public", auth, swapController.getPublicSwaps);

/**
 * @openapi
 * /swap/my:
 *   get:
 *     summary: Get my swap requests
 *     description: Returns requests created by me or assigned to me.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Swap requests fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/my", auth, swapController.getMySwaps);

/**
 * @openapi
 * /swap/available:
 *   get:
 *     summary: Get available assignments
 *     description: Returns assignments available for creating a swap request.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Available assignments fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/available", auth, swapController.getAvailableAssignments);

/**
 * @openapi
 * /swap/admin/pending:
 *   get:
 *     summary: Get pending admin requests
 *     description: Returns swap requests waiting for admin approval.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pending requests fetched successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 */
router.get(
  "/admin/pending",
  auth,
  isAdmin,
  swapController.getPendingAdminSwaps
);

/**
 * @openapi
 * /swap/{id}/cancel:
 *   patch:
 *     summary: Cancel swap request
 *     description: Request creator cancels a pending swap request.
 *     tags:
 *       - Swap Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Swap request cancelled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not allowed
 *       404:
 *         description: Swap request not found
 */
router.patch("/:id/cancel", auth, swapController.cancelSwap);

module.exports = router;