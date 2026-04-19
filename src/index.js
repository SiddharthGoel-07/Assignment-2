require("dotenv").config();

const app = require("./app");
const { connectPostgres } = require("./config/postgres");
const connectMongoDB = require("./config/mongodb");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectPostgres();
    await connectMongoDB();

    app.listen(PORT, () => {
      // This confirms both databases are connected before serving requests.
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
