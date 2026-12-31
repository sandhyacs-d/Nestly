import mongoose from "mongoose";
import Conversation from "../models/conversation.js";
import Message from "../models/message.js";
import RoommateRequest from "../models/roommateRequest.js";
import { getIO } from "../socket/io.js";
import { AppError } from "../errors/appError.js";
import { createMessage } from "../services/messageService.js";

export async function getOrCreateConversation(req, res) {
    const { requestId } = req.params;

    if (!mongoose.isValidObjectId(requestId)) {
        throw new AppError("Invalid roommate request ID", 400);
    }

    const request = await RoommateRequest.findById(requestId);

    if (!request) {
        throw new AppError("Roommate request not found", 404);
    }

    const isParticipant =
        request.sender.toString() === req.user._id.toString() ||
        request.recipient.toString() === req.user._id.toString();

    if (!isParticipant) {
        throw new AppError(
            "You are not authorized to access this conversation",
            403
        );
    }

    const existingConversation = await Conversation.findOne({
        roommateRequest: requestId
    });

    if (existingConversation) {
        return res.status(200).json({
            success: true,
            message: "Conversation retrieved successfully",
            data: { conversation: existingConversation }
        });
    }

    if (request.status !== "accepted") {
        throw new AppError("A conversation can only be created for an accepted roommate request", 403);
    }

    let conversation;

    try {
        conversation = await Conversation.create({
            roommateRequest: request._id,
            participants: [request.sender, request.recipient]
        });
    } catch (error) {
        if (error.code !== 11000) {
            throw error;
        }

        conversation = await Conversation.findOne({
            roommateRequest: request._id
        });

        if (!conversation) {
            throw error;
        }

        return res.status(200).json({
            success: true,
            message: "Conversation retrieved successfully",
            data: { conversation }
        });
    }

    return res.status(201).json({
        success: true,
        message: "Conversation created successfully",
        data: { conversation }
    });
}


export async function sendMessage(req, res) {
    const { conversationId } = req.params;
    const { content } = req.body;

    const message = await createMessage(
        conversationId,
        req.user._id,
        content
    );


    const io = getIO();

    io.to(message.conversation.toString()).emit("message:new", {
        message
    });

    return res.status(201).json({
        success: true,
        message: "Message sent successfully",
        data: { message }
    });
}

export async function getMessages(req, res) {
    const { conversationId } = req.params;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const latestFirst = req.query.order === "latest";
    const direction = latestFirst ? -1 : 1;

    if (!mongoose.isValidObjectId(conversationId)) {
        throw new AppError("Invalid conversation ID", 400);
    }


    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
        throw new AppError("Conversation not found", 404);
    }

    const isParticipant = conversation.participants.some(
        (participant) => participant.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
        throw new AppError(
            "You are not authorized to access this conversation",
            403
        );
    }

    const [messages, totalMessages] = await Promise.all([
        Message.find({ conversation: conversationId })
            .sort({ createdAt: direction, _id: direction })
            .skip(skip)
            .limit(limit),

        Message.countDocuments({ conversation: conversationId })
    ]);

    // Each page is still displayed oldest to newest
    if (latestFirst) messages.reverse();
    return res.status(200).json({
        success: true,
        message: "Messages retrieved successfully",
        data: {
            messages,
            pagination: {
                page,
                limit,
                totalMessages,
                totalPages: Math.ceil(totalMessages / limit)
            }
        }
    });
}

export async function getConversations(req, res) {
    const conversations = await Conversation.find({
        participants: req.user._id
    })
        .populate("participants", "name")
        .populate("roommateRequest", "sender recipient status createdAt")
        .sort({ updatedAt: -1 });

    const userId = req.user._id.toString();

    const summaries = await Promise.all(conversations.map(async (conversation) => {
        const readAt = conversation.lastReadAt?.get(userId) || new Date(0);

        const [lastMessage, unreadCount] = await Promise.all([
            Message.findOne({ conversation: conversation._id })
                .sort({ createdAt: -1 })
                .select("content sender createdAt"),
            Message.countDocuments({
                conversation: conversation._id,
                sender: { $ne: req.user._id },
                createdAt: { $gt: readAt }
            })
        ]);

        // Don't reveal when the other person last read
        const { lastReadAt, ...data } = conversation.toObject();

        return { ...data, lastMessage, unreadCount };
    }));

    return res.status(200).json({
        success: true,
        results: summaries.length,
        data: { conversations: summaries }
    });
}

export async function markAsRead(req, res) {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
        throw new AppError("Invalid conversation ID", 400);
    }

    const result = await Conversation.updateOne(
        { _id: conversationId, participants: req.user._id },
        { $set: { [`lastReadAt.${req.user._id}`]: new Date() } },
        // Reading must not move the conversation up the inbox
        { timestamps: false }
    );

    if (result.matchedCount === 0) {
        throw new AppError("Conversation not found", 404);
    }

    return res.status(200).json({ success: true });
}


