
import mongoose from "mongoose";
import User from "../models/user.js";
import Conversation from "../models/conversation.js";
import Message from "../models/message.js";
import { AppError } from "../errors/appError.js";
import { getIO } from "../socket/io.js";

export async function createMessage(conversationId, senderId, content) {
    if (!mongoose.isValidObjectId(conversationId)) {
        throw new AppError("Invalid conversation ID", 400);
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
        throw new AppError("Conversation not found", 404);
    }

    const isParticipant = conversation.participants.some(
        (participant) => participant.toString() === senderId.toString()
    );

    if (!isParticipant) {
        throw new AppError(
            "You are not authorized to send messages in this conversation",
            403
        );
    }

    if (typeof content !== "string" || !content.trim()) {
        throw new AppError("Message content is required", 400);
    }

    if (content.trim().length > 2000) {
        throw new AppError("Message cannot exceed 2000 characters", 400);
    }

    const user = await User.findById(senderId)
        .select("isActive isSuspended");

    if (!user || user.isActive === false || user.isSuspended === true) {
        throw new AppError("Your account is not authorized to send messages.", 403);
    }

    const message = await Message.create({
        conversation: conversation._id,
        sender: senderId,
        content: content.trim()
    });

    // Move this conversation to the top of both users' inboxes
    await Conversation.updateOne(
        { _id: conversation._id },
        { $set: { updatedAt: message.createdAt } }
    );

    // Tell the other person's browser that their inbox changed
    try {
        const recipient = conversation.participants.find(
            (participant) => participant.toString() !== senderId.toString()
        );
        getIO().to(`user:${recipient.toString()}`).emit("inbox:updated");
    } catch (error) {
        // The message is saved, so a live update failure shouldn't fail the request
        console.error("Failed to emit inbox update:", error);
    }

    return message;


}
