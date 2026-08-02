require("dotenv").config()

const http = require('http');
const app = require("./src/app")
const connectDB =require('./src/config/db')
const {initSocket} = require("./src/sockets/initsocket")

const server = http.createServer(app);


// DB.....
connectDB();


// Socket....
initSocket(server);


const PORT = process.env.PORT || 3000;

server.listen(PORT,()=>{
    console.log("Listening on PORT"+ PORT);
    
})