// import app from backend/app
const app = require("./backend/app");


// server is lestening on port 3000
// server adress: http://localhost:3002
app.listen(3002, () => { 
    console.log("server is lestening on port 3002...");
    
});

