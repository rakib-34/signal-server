const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());

const server = http.createServer(app);

// Socket.IO Server
const io = new Server(server, {
  cors: {
    origin: "*",   // Allow all clients
    methods: ["GET", "POST"]
  }
});

// When user connects
io.on("connection", (socket) => {
  console.log("User Connected: ", socket.id);

  // Join Room
  socket.on("join_room", (room) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room ${room}`);
  });

  // Send Message → Server → Other Users
  socket.on("send_message", (data) => {
    console.log("Message Received: ", data);

    // broadcast to room
    socket.to(data["room"]).emit("receive_message", {
      message: data["message"],
      time: data["time"],
      senderId: socket.id
    });
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log("User Disconnected: ", socket.id);
  });
});

// Running server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Signal Server Running at port ${PORT}`);
});
