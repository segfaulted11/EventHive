import app from "./app";
import config from "./config";
import { initDB } from "./db";
const PORT = config.port || 5000;
const main =async()=>{

initDB();
// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
}
main();