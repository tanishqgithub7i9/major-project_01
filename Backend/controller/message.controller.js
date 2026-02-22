
import { getReceiverSocketId, io } from "../SocketIO/server.js";
import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { containsSimpleAbuse } from "../utils/simpleFilter.js";
import { checkAbuseWithAI } from "../utils/aiModeration.js";

export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Message cannot be empty",
      });
    }

    // 🔥 1️⃣ Basic Filter
    if (containsSimpleAbuse(message)) {
      return res.status(400).json({
        error: "Message blocked 🚫",
      });
    }

    // 🔥 2️⃣ AI Moderation
    const aiResult = await checkAbuseWithAI(message);

    if (aiResult?.flagged) {
      return res.status(400).json({
        error: "AI detected harmful content 🚫",
      });
    }

    // 🔥 3️⃣ Save Message

    let conversation = await Conversation.findOne({
      members: { $all: [senderId, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        members: [senderId, receiverId],
      });
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      message,
    });

    conversation.messages.push(newMessage._id);

    await Promise.all([conversation.save(), newMessage.save()]);

    const receiverSocketId = getReceiverSocketId(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    return res.status(201).json(newMessage);

  } catch (error) {
    console.log("Error in sendMessage:", error.message);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

export const getMessage = async (req, res) => {
  try {
    const { id: chatUser } = req.params;
    const senderId = req.user._id;

    let conversation = await Conversation.findOne({
      members: { $all: [senderId, chatUser] },
    }).populate("messages");

    if (!conversation) {
      return res.status(200).json([]);
    }

    return res.status(200).json(conversation.messages);

  } catch (error) {
    console.log("Error in getMessage:", error.message);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

