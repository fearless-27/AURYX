import prisma from "../db.js";
import { notifyUser } from "./socket.js";

interface NotificationParams {
    userId: string;
    type: string;
    title: string;
    message?: string;
}

export const createNotification = async (params: NotificationParams) => {
    try {
        const notification = await prisma.notification.create({
            data: {
                userId: params.userId,
                type: params.type,
                title: params.title,
                message: params.message
            }
        });

        // Emit via Socket.io
        notifyUser(params.userId, notification);

        return notification;
    } catch (err) {
        console.error("Failed to create notification:", err);
        return null;
    }
};
