import { Server } from "socket.io";
import { Server as HttpServer } from "http";

let io: Server;

export const initSocket = (server: HttpServer, allowedOrigins: string[]) => {
    io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        console.log("🔌 Client connected:", socket.id);

        socket.on("join", (userId: string) => {
            socket.join(`user:${userId}`);
            console.log(`👤 User ${userId} joined their notification room`);
        });

        socket.on("disconnect", () => {
            console.log("🔌 Client disconnected:", socket.id);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};

export const notifyUser = (userId: string, notification: any) => {
    if (io) {
        io.to(`user:${userId}`).emit("notification", notification);
    }
};
