import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyA07rYvdI0KtoBrocLJOorKEf3nEADilRk";

let genAI;
let chat;

export const initializeGemini = (systemInstruction = "") => {
    if (!API_KEY) {
        console.error("VITE_GEMINI_API_KEY is missing");
        return;
    }

    genAI = new GoogleGenerativeAI(API_KEY);

    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction
    });

    chat = model.startChat({
        history: []
    });
};

export const chatWithGemini = async (message) => {
    if (!chat) {
        initializeGemini();
    }

    try {
        const result = await chat.sendMessage(message);
        return result.response.text();
    } catch (error) {
        console.error("Gemini error:", error);
        return "Error connecting to Gemini: " + error.message;
    }
};
