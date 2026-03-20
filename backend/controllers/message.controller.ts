import { Request, Response } from "express";
import { getChatById } from "../db/queries/chat.js";
import { createMessage, getMessages } from "../db/queries/message.js";

export const getMessagesHandler = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id: chatId } = req.params as { id: string };
    const chat = await getChatById(chatId);
    if (!chat || chat.user_id !== req.user.sub) {
      return res.status(403).json({ error: "Forbidden" });
    }
    const messages = await getMessages(chatId, 10);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal error" });
  }
};
export const sendMessageHandler = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { id: chatId } = req.params as { id: string };
    const { query,mode} = req.body;
    
    const chat = await getChatById(chatId);
    if (!chat || chat.user_id !== req.user.sub) {
      return res.status(403).json({ error: "Forbidden" });
    }
    await createMessage(chatId, "user", query);

    const history = await getMessages(chatId, 10);

    const pythonApiUrl = process.env.ORCHESTRATOR_URL || "http://127.0.0.1:8000";
    
    const endpointMap: Record<string, string> = {
    query: "query",
    chatllm: "chatllm",
    };

    const endpoint = endpointMap[mode] || "chatllm";

    const orchestratorRes = await fetch(`${pythonApiUrl}/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: query,
        history: history
      }),
    });

    if (!orchestratorRes.ok) {
      const errorDetails = await orchestratorRes.text();
      console.error("FastAPI 422 Error Details:", errorDetails);
      throw new Error(`Python orchestrator failed with status: ${orchestratorRes.status}`);
    }

    const data = await orchestratorRes.json();
    const response = data.answer;

    await createMessage(chatId, "assistant", response);
    res.json({ response });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal error" });
  }
};