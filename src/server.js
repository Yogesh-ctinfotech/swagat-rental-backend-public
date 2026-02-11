import http from "http";
import app from "./app.js";
import { env } from "./config/env.js";
import { checkDbConnection } from "./config/db.js";
import { initSocket } from "./sockets/index.js";

const startServer = async () => {
  await checkDbConnection();

  const server = http.createServer(app);

   // 🔥 init socket
  initSocket(server);

  server.listen(env.PORT, () => {
    console.log(`🚀 Server running on port ${env.PORT}`);
  });
};

startServer();
