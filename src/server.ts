
import app from "./app";
import config from "./config";
import { initDB } from "./db";

const PORT = process.env.PORT || config.port || 5000;

const main = async () => {
  try {
    await initDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

main();
