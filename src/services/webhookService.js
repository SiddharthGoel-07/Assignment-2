const axios = require("axios");

function wait(duration) {
  return new Promise((resolve) => setTimeout(resolve, duration));
}

async function postWithRetry(url, payload, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      await axios.post(url, payload);
      return true;
    } catch (error) {
      if (attempt === retries) {
        break;
      }

      const delay = 1000 * 2 ** attempt;
      await wait(delay);
    }
  }

  return false;
}

async function sendTaskCompletionWebhook(task) {
  const analyticsWebhookUrl = process.env.ANALYTICS_WEBHOOK_URL;

  if (!analyticsWebhookUrl) {
    console.error(`[WEBHOOK FAILED] Could not deliver completion event for task ${task._id}`);
    return false;
  }

  const delivered = await postWithRetry(analyticsWebhookUrl, {
    taskId: String(task._id),
    title: task.title,
    completedAt: task.updatedAt ? task.updatedAt.toISOString() : new Date().toISOString(),
    userId: String(task.userId)
  });

  if (!delivered) {
    console.error(`[WEBHOOK FAILED] Could not deliver completion event for task ${task._id}`);
  }

  return delivered;
}

module.exports = {
  sendTaskCompletionWebhook
};