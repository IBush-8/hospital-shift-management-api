const express = require("express");
const router = express.Router();

const userController = require("../controllers/user");
const adminController = require("../controllers/admin");
const signUpController = require("../controllers/auth");

const isAuth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

/**
 * @openapi
 * /admin/add-shift:
 *   post:
 *     summary: Create a new shift
 *     description: Create a hospital shift.
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - date
 *               - shiftType
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-08-10"
 *               shiftType:
 *                 type: string
 *                 enum:
 *                   - morning
 *                   - evening
 *                   - night
 *                 example: morning
 *     responses:
 *       201:
 *         description: Shift created successfully
 *       400:
 *         description: Missing required fields
 *       409:
 *         description: Shift already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       500:
 *         description: Internal server error
 */
router.post("/add-shift", isAuth, isAdmin, adminController.addShift);

/**
 * @openapi
 * /admin/add-user:
 *   post:
 *     summary: Create new user
 *     description: Create a new hospital user.
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - personalCode
 *               - password
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ali Mohammadi
 *               personalCode:
 *                 type: string
 *                 example: "1001"
 *               password:
 *                 type: string
 *                 example: "123456"
 *               role:
 *                 type: string
 *                 enum:
 *                   - admin
 *                   - user
 *               department:
 *                 type: string
 *                 example: ICU
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       409:
 *         description: Personnel code already exists
 *       500:
 *         description: Internal server error
 */
router.post("/add-user", isAuth, isAdmin, signUpController.signUp);

/**
 * @openapi
 * /admin/users:
 *   get:
 *     summary: Get users
 *     description: Return all users with optional filters.
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: personalCode
 *         schema:
 *           type: string
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *       - in: query
 *         name: department
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Users fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/users", isAuth, userController.getUsers);

/**
 * @openapi
 * /admin/shifts/{shiftId}:
 *   put:
 *     summary: Update shift
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: shiftId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-08-15"
 *               shiftType:
 *                 type: string
 *                 enum:
 *                   - morning
 *                   - evening
 *                   - night
 *                 example: evening
 *     responses:
 *       200:
 *         description: Shift updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Shift not found
 *       500:
 *         description: Internal server error
 */
router.put("/shifts/:shiftId", isAuth, isAdmin, adminController.editShift);

/**
 * @openapi
 * /admin/disable/{userId}:
 *   put:
 *     summary: Disable user
 *     description: Disable a user account.
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User disabled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.put("/disable/:userId", isAuth, isAdmin, adminController.disActiveUser);

/**
 * @openapi
 * /admin/enable/{userId}:
 *   put:
 *     summary: Enable user
 *     description: Enable a disabled user account.
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User enabled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.put("/enable/:userId", isAuth, isAdmin, adminController.activeUser);

/**
 * @openapi
 * /admin/users/{userId}:
 *   put:
 *     summary: Update user
 *     description: Update user information.
 *     tags:
 *       - Admin
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ali Mohammadi
 *               personalCode:
 *                 type: string
 *                 example: "1001"
 *               role:
 *                 type: string
 *                 enum:
 *                   - admin
 *                   - user
 *               department:
 *                 type: string
 *                 example: ICU
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.put("/users/:userId", isAuth, isAdmin, adminController.updateUser);

module.exports = router;