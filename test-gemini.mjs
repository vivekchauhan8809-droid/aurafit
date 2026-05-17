import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";

async function main() {
  const envContent = fs.readFileSync(".env.local", "utf8");
  const keyLine = envContent.split("\n").find(line => line.startsWith("GEMINI_API_KEY="));
  const apiKey = keyLine ? keyLine.split("=")[1].trim() : "";

  if (!apiKey) {
    console.log("No API key found.");
    return;
  }

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await res.json();
    console.log("Available models:", data.models?.map(m => m.name).join(", "));
  } catch(e) {
    console.log("Failed to fetch models:", e.message);
  }
}

main();
