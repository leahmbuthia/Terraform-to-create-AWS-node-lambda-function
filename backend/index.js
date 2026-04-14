require("dotenv").config();
const app = require("./src/app");

app.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});