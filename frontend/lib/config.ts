const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8080";
const WORKER_BASE_URL = process.env.EXPO_PUBLIC_WORKER_URL ?? "http://localhost:8787";

export const config = {
  apiBaseUrl: API_BASE_URL,
  workerBaseUrl: WORKER_BASE_URL,
};

export async function pingBackend(): Promise<string> {
  const response = await fetch(`${config.apiBaseUrl}/api/test`);
  return response.text();
}

export async function pingWorker(): Promise<string> {
  const response = await fetch(`${config.workerBaseUrl}/test`);
  return response.text();
}

export async function sendWorkerEvent(): Promise<string> {
  const response = await fetch(`${config.workerBaseUrl}/send-event`, {
    method: "POST",
  });
  return response.text();
}
