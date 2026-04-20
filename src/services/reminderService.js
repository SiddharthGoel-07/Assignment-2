const axios = require("axios");

const scheduledReminders = new Map();

function clearScheduledReminder(taskId) {
  const key = String(taskId);
  const timeoutId = scheduledReminders.get(key);

  if (timeoutId) {
    clearTimeout(timeoutId);
    scheduledReminders.delete(key);
  }
}

async function triggerReminder(task) {
  const reminderWebhookUrl = process.env.REMINDER_WEBHOOK_URL;

  console.log(`[REMINDER] Task "${task.title}" is due in 1 hour for user ${task.userId}`);

  if (!reminderWebhookUrl) {
    return;
  }

  try {
    await axios.post(reminderWebhookUrl, {
      taskId: String(task._id),
      title: task.title,
      dueDate: task.dueDate,
      userId: String(task.userId)
    });
  } catch (_error) {
    console.error(`[REMINDER FAILED] Could not deliver reminder for task ${task._id}`);
  }
}

function scheduleTaskReminder(task) {
  const taskId = String(task._id);
  clearScheduledReminder(taskId);

  if (!task.dueDate || task.status === "completed") {
    return;
  }

  const reminderTime = new Date(task.dueDate).getTime() - 60 * 60 * 1000;
  const delay = Math.max(reminderTime - Date.now(), 0);

  const timeoutId = setTimeout(async () => {
    scheduledReminders.delete(taskId);
    await triggerReminder(task);
  }, delay);

  scheduledReminders.set(taskId, timeoutId);
}

function cancelTaskReminder(taskId) {
  clearScheduledReminder(taskId);
}

module.exports = {
  scheduleTaskReminder,
  cancelTaskReminder
};