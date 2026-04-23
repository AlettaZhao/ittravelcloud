const DEFAULT_ENDPOINT = "https://api.moonshot.cn/v1/chat/completions";
const DEFAULT_MODEL = "kimi-k2.5";

export async function createChatResponse({
  method = "POST",
  system,
  user,
  apiKey = process.env.MOONSHOT_API_KEY,
  endpoint = process.env.MOONSHOT_ENDPOINT || DEFAULT_ENDPOINT,
  model = process.env.KIMI_MODEL || DEFAULT_MODEL,
}) {
  if (method !== "POST") {
    return {
      status: 405,
      headers: { Allow: "POST" },
      body: { error: "Method not allowed" },
    };
  }

  const normalizedKey = apiKey?.trim().replace(/^Bearer\s+/i, "");
  if (!normalizedKey) {
    return {
      status: 500,
      body: {
        code: "no-key",
        error: "Missing MOONSHOT_API_KEY environment variable",
      },
    };
  }

  if (typeof user !== "string" || !user.trim()) {
    return {
      status: 400,
      body: {
        code: "bad-request",
        error: "Missing user message",
      },
    };
  }

  const messages = [];
  if (typeof system === "string" && system.trim()) {
    messages.push({ role: "system", content: system.slice(0, 4000) });
  }
  messages.push({ role: "user", content: user.slice(0, 2000) });

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${normalizedKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: 300,
        temperature: 0.6,
        thinking: { type: "disabled" },
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        status: response.status,
        body: {
          code: "kimi-error",
          error: data.error?.message || "Kimi API request failed",
        },
      };
    }

    return {
      status: 200,
      body: {
        text: data.choices?.[0]?.message?.content || "",
      },
    };
  } catch {
    return {
      status: 502,
      body: {
        code: "network-error",
        error: "Unable to reach Kimi API",
      },
    };
  }
}
