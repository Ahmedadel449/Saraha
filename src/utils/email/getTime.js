import { DateNow } from "../../db/models/user.model.js";

export function getRemainingTime(counterTimer) {
    if (!counterTimer) {
        return { minutes: 0, seconds: 0 }; // Handle cases where counterTimer is missing
    }

    const remainingTimeMs = counterTimer - DateNow();
    const remainingSeconds = Math.max(0, Math.floor(remainingTimeMs / 1000)); // Ensure non-negative
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    return { minutes, seconds };
}