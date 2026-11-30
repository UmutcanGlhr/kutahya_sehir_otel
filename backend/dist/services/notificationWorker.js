import { processPendingNotifications, } from "./notificationService.js";
let running = false;
export function startNotificationWorker() {
    const intervalMs = Math.max(5000, Number(process.env.NOTIFICATION_WORKER_INTERVAL_MS ||
        "10000"));
    async function tick() {
        if (running)
            return;
        running = true;
        try {
            await processPendingNotifications(25);
        }
        catch (error) {
            console.error("Notification worker error:", error);
        }
        finally {
            running = false;
        }
    }
    void tick();
    const timer = setInterval(() => {
        void tick();
    }, intervalMs);
    timer.unref?.();
    console.log(`Notification worker started (${intervalMs} ms).`);
}
