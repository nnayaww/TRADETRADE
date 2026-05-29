export interface Env {
  EVENT_QUEUE: Queue<QueueMessage>;
  API_URL: string;
}

export interface QueueMessage {
  type: string;
  message?: string;
  [key: string]: unknown;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/test") {
      return new Response("Worker is running", {
        headers: { "Content-Type": "text/plain" },
      });
    }

    if (url.pathname === "/send-event" && request.method === "POST") {
      await env.EVENT_QUEUE.send({
        type: "TEST_EVENT",
        message: "Hello TradePay",
      });
      return new Response("Queued!", {
        headers: { "Content-Type": "text/plain" },
      });
    }

    if (url.pathname === "/forward-event" && request.method === "POST") {
      const body = (await request.json()) as QueueMessage;
      const response = await fetch(`${env.API_URL}/api/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await response.text();
      return new Response(text, {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        service: "tradepay-worker",
        endpoints: ["/test", "POST /send-event", "POST /forward-event"],
      }),
      { headers: { "Content-Type": "application/json" } },
    );
  },

  async queue(batch: MessageBatch<QueueMessage>, _env: Env): Promise<void> {
    for (const msg of batch.messages) {
      console.log("Received:", msg.body);
      msg.ack();
    }
  },
};
