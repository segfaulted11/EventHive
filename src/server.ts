import app from "./app";
import { initDB } from "./db";
const PORT = 3000;
const main =async()=>{

initDB();
// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
}
main();