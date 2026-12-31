
import express from "express";

import {
    createRoommateRequest,
    getReceivedRoommateRequests,
    getSentRoommateRequests,
    updateRoommateRequestStatus,
    cancelRoommateRequest,
    getSenderProfile
} from "../controllers/roommateRequestController.js";

import { authMiddleware } from "../middleware/protect.js";

const router = express.Router();

/**
 * @swagger
 * /api/roommate-requests/{recipientId}:
 *   post:
 *     summary: Send a roommate request
 *     tags:
 *       - Roommate Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: recipientId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 maxLength: 1000
 *     responses:
 *       201:
 *         description: Roommate request sent successfully
 *       400:
 *         description: Invalid recipient ID, self-request, or message
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only renters can send roommate requests
 *       404:
 *         description: Recipient has no active roommate profile
 *       409:
 *         description: Request already sent to this renter
 */
router.post("/:recipientId", authMiddleware, createRoommateRequest);

/**
 * @swagger
 * /api/roommate-requests/received:
 *   get:
 *     summary: Get received roommate requests
 *     tags:
 *       - Roommate Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Received roommate requests retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only renters can view roommate requests
 */
router.get("/received", authMiddleware, getReceivedRoommateRequests);

/**
 * @swagger
 * /api/roommate-requests/sent:
 *   get:
 *     summary: Get sent roommate requests
 *     tags:
 *       - Roommate Requests
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sent roommate requests retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only renters can view sent roommate requests
 */
router.get("/sent", authMiddleware, getSentRoommateRequests);

/**
 * @swagger
 * /api/roommate-requests/{requestId}/sender-profile:
 *   get:
 *     summary: Get roommate request sender's profile
 *     description: >
 *       Allows only the recipient of a pending or accepted roommate request
 *       to view the sender's active roommate profile.
 *     tags:
 *       - Roommate Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB roommate request ID
 *     responses:
 *       200:
 *         description: Sender's active roommate profile retrieved successfully
 *       400:
 *         description: Invalid roommate request ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Roommate request not found or sender has no active roommate profile
 *       500:
 *         description: Internal server error
 */
router.get("/:requestId/sender-profile", authMiddleware, getSenderProfile);
/**
 * @swagger
 * /api/roommate-requests/{requestId}/status:
 *   patch:
 *     summary: Accept or reject a roommate request
 *     tags:
 *       - Roommate Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [accepted, rejected]
 *     responses:
 *       200:
 *         description: Roommate request status updated successfully
 *       400:
 *         description: Invalid request ID or status
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only renters can update roommate requests
 *       404:
 *         description: Roommate request not found
 *       409:
 *         description: Request has already been processed
 */
router.patch(
    "/:requestId/status",
    authMiddleware,
    updateRoommateRequestStatus
);

/**
 * @swagger
 * /api/roommate-requests/{requestId}:
 *   delete:
 *     summary: Withdraw a pending roommate request
 *     description: Allows the sender to withdraw their own pending request.
 *     tags:
 *       - Roommate Requests
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB roommate request ID
 *     responses:
 *       200:
 *         description: Roommate request withdrawn successfully
 *       400:
 *         description: Invalid roommate request ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Only renters can withdraw roommate requests
 *       404:
 *         description: Roommate request not found
 *       409:
 *         description: Only pending requests can be withdrawn
 */
router.delete("/:requestId", authMiddleware, cancelRoommateRequest);

export default router;
