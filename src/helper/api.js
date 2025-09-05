const LOCAL_IP = "192.168.0.122";
const PORT = 3000;
const BASE_URL = `http://${LOCAL_IP}:${PORT}`;

export async function sendChatMessage(prompt, useResponsesAPI = false) {
  try {
    const res = await fetch(`${BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, useResponsesAPI }),
    });

    const data = await res.json();
    if (res.ok) {
      return data.text;
    } else {
      throw new Error(data.error || "Unknown error");
    }
  } catch (err) {
    console.error("Chat request failed:", err);
    return "Error contacting server";
  }
}
