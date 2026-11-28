
import type { AssistantRequest, AssistantStreamMetadata } from "../types/assistant";

const API_BASE_URL =import.meta.env.VITE_API_BASE_URL ||"http://127.0.0.1:8000/api/v1";

interface StreamCallbacks {
  onChunk: (content: string) => void;
  onComplete?: (metadata: AssistantStreamMetadata) => void;
}

export async function streamAssistantAnswer(payload: AssistantRequest,callbacks: StreamCallbacks,signal?: AbortSignal): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/assistant/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    let message = `Assistant request failed (${response.status})`;

    try {
      const errorData = await response.json();
      message =
        typeof errorData.detail === "string"
          ? errorData.detail
          : message;
    } catch {
      // Keep the HTTP status message if the response isn't JSON.
    }

    throw new Error(message);
  }

  if (!response.body) {
    throw new Error("Your browser does not support response streaming.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const processEvent = (eventBlock: string) => {
    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of eventBlock.split(/\r?\n/)) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (dataLines.length === 0) return;

    const data = dataLines.join("\n");

    if (eventName === "token") {
      const parsed = JSON.parse(data) as { content: string };
      callbacks.onChunk(parsed.content);
    }

    if (eventName === "done") {
      const parsed = JSON.parse(data) as AssistantStreamMetadata;
      callbacks.onComplete?.(parsed);
    }

    if (eventName === "error") {
      throw new Error(data);
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? "";

      for (const eventBlock of events) {
        processEvent(eventBlock);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processEvent(buffer);
    }
  } finally {
    reader.releaseLock();
  }
}
