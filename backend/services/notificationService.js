
import Notification from "../models/notification.js";
import { getIO } from "../socket/io.js";

export async function createNotification({
    recipient,
    type,
    message,
    relatedUser,
    relatedProperty,
    relatedRoommateRequest,
    relatedEnquiry
}) {
    const notification = await Notification.create({
        recipient,
        type,
        message,
        ...(relatedUser && { relatedUser }),
        ...(relatedProperty && { relatedProperty }),
        ...(relatedRoommateRequest && { relatedRoommateRequest }),
        ...(relatedEnquiry && { relatedEnquiry })
    });

    try {
        const io = getIO();

        io.to(`user:${recipient.toString()}`).emit("notification:new", {
            notification
        });
    } catch (error) {
        console.error("Failed to emit real-time notification:", error);
    }

    return notification;
}

export async function createNotificationSafely(notificationData) {
    try {
        return await createNotification(notificationData);
    } catch (error) {
        console.error("Failed to create notification:", error);
        return null;
    }
}
