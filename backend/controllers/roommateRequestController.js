
import mongoose from "mongoose";
import RoommateRequest from "../models/roommateRequest.js";
import RoommateProfile from "../models/roommateProfile.js";
import { AppError } from "../errors/appError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createNotificationSafely } from "../services/notificationService.js";
import { isUserHidden } from "../utils/hiddenUsers.js";

export const createRoommateRequest = asyncHandler(async (req, res) => {
    const { recipientId } = req.params;
    const { message } = req.body || {};

    if (req.user.role !== "renter") {
        throw new AppError("Only renters can send roommate requests", 403);
    }

    if (!mongoose.isValidObjectId(recipientId)) {
        throw new AppError("Invalid recipient ID", 400);
    }

    if (recipientId === req.user._id.toString()) {
        throw new AppError(
            "You cannot send a roommate request to yourself",
            400
        );
    }

    if (message !== undefined) {
        if (
            typeof message !== "string" ||
            !message.trim() ||
            message.trim().length > 1000
        ) {
            throw new AppError(
                "Message must be a non-empty string of at most 1000 characters",
                400
            );
        }
    }

    const recipientProfile = await RoommateProfile.findOne({
        user: recipientId,
        isActive: true
    });

    if (!recipientProfile || await isUserHidden(recipientId)) {
        throw new AppError(
            "Recipient does not have an active roommate profile",
            404
        );
    }

    const incomingRequest = await RoommateRequest.exists({
        sender: recipientId,
        recipient: req.user._id,
        status: { $in: ["pending", "accepted"] }
    });

    if (incomingRequest) {
        throw new AppError("This renter has already sent you a request", 409);
    }

    // A withdrawn request is removed so that a fresh one can be sent
    await RoommateRequest.deleteOne({
        sender: req.user._id,
        recipient: recipientId,
        status: "cancelled"
    });

    const existingRequest = await RoommateRequest.findOne({
        sender: req.user._id,
        recipient: recipientId
    });

    if (existingRequest) {
        throw new AppError(
            "You have already sent a request to this renter",
            409
        );
    }

    try {
        const roommateRequest = await RoommateRequest.create({
            sender: req.user._id,
            recipient: recipientId,
            ...(message !== undefined && {
                message: message.trim()
            })
        });

        await createNotificationSafely({
            recipient: recipientId,
            type: "roommate_request",
            message: "You received a new roommate request.",
            relatedUser: req.user._id,
            relatedRoommateRequest: roommateRequest._id
        });

        return res.status(201).json({
            success: true,
            message: "Roommate request sent successfully",
            data: { roommateRequest }
        });
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                "You have already sent a request to this renter",
                409
            );
        }

        throw error;
    }
});

export const getReceivedRoommateRequests = asyncHandler(async (req, res) => {
    if (req.user.role !== "renter") {
        throw new AppError(
            "Only renters can view roommate requests",
            403
        );
    }

    const requests = await RoommateRequest.find({
        recipient: req.user._id
    })
        .populate("sender", "name")
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        results: requests.length,
        data: { requests }
    });
});

export const getSentRoommateRequests = asyncHandler(async (req, res) => {
    if (req.user.role !== "renter") {
        throw new AppError(
            "Only renters can view roommate requests",
            403
        );
    }

    const requests = await RoommateRequest.find({
        sender: req.user._id
    })
        .populate("recipient", "name")
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        results: requests.length,
        data: { requests }
    });
});

export const updateRoommateRequestStatus = asyncHandler(async (req, res) => {
    const { requestId } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(requestId)) {
        throw new AppError("Invalid roommate request ID", 400);
    }

    if (req.user.role !== "renter") {
        throw new AppError(
            "Only renters can update roommate requests",
            403
        );
    }

    if (!["accepted", "rejected"].includes(status)) {
        throw new AppError(
            "Status must be either accepted or rejected",
            400
        );
    }

    const request = await RoommateRequest.findOneAndUpdate(
        {
            _id: requestId,
            recipient: req.user._id,
            status: "pending"
        },
        { $set: { status } },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!request) {
        const existingRequest = await RoommateRequest.findOne({
            _id: requestId,
            recipient: req.user._id
        }).select("_id status");

        if (!existingRequest) {
            throw new AppError("Roommate request not found", 404);
        }

        throw new AppError(
            "This request has already been processed",
            409
        );
    }

    await createNotificationSafely({
        recipient: request.sender,
        type: "roommate_request_updated",
        message: `Your roommate request was ${status}.`,
        relatedUser: req.user._id,
        relatedRoommateRequest: request._id
    });

    return res.status(200).json({
        success: true,
        message: `Roommate request ${status} successfully`,
        data: { request }
    });
});

export const cancelRoommateRequest = asyncHandler(async (req, res) => {
    const { requestId } = req.params;

    if (!mongoose.isValidObjectId(requestId)) {
        throw new AppError("Invalid roommate request ID", 400);
    }

    if (req.user.role !== "renter") {
        throw new AppError(
            "Only renters can withdraw roommate requests",
            403
        );
    }

    const request = await RoommateRequest.findOneAndUpdate(
        {
            _id: requestId,
            sender: req.user._id,
            status: "pending"
        },
        { $set: { status: "cancelled" } },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!request) {
        const existingRequest = await RoommateRequest.findOne({
            _id: requestId,
            sender: req.user._id
        }).select("_id status");

        if (!existingRequest) {
            throw new AppError("Roommate request not found", 404);
        }

        throw new AppError(
            "Only pending requests can be withdrawn",
            409
        );
    }

    await createNotificationSafely({
        recipient: request.recipient,
        type: "roommate_request_updated",
        message: "A roommate request sent to you was withdrawn.",
        relatedUser: req.user._id,
        relatedRoommateRequest: request._id
    });

    return res.status(200).json({
        success: true,
        message: "Roommate request withdrawn successfully",
        data: { request }
    });
});

export const getSenderProfile = asyncHandler(async (req, res) => {
    const { requestId } = req.params;

    if (!mongoose.isValidObjectId(requestId)) {
        throw new AppError("Invalid request ID", 400);
    }

    // Matching on recipient means nobody else can use this request
    const roommateRequest = await RoommateRequest.findOne({
        _id: requestId,
        recipient: req.user._id,
        status: { $in: ["pending", "accepted"] }
    });

    if (!roommateRequest) {
        throw new AppError("Roommate request not found", 404);
    }

    const profile = await RoommateProfile.findOne({
        user: roommateRequest.sender,
        isActive: true
    }).select("-__v");

    if (!profile || await isUserHidden(roommateRequest.sender)) {
        throw new AppError("This person has no active roommate profile", 404);
    }

    res.status(200).json({ success: true, data: { profile } });
});