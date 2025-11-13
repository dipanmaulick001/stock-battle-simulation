const express = require("express")
const http = require("http")
require("dotenv").config()

const app = express()
const server = http.createServer(app); //http server wrapper

app.use(express.json()); //middleware

const cors = require("cors");
app.use(cors());


//socket.io
const { Server } = require("socket.io")
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});


app.set("io", io);

//routes
const battleRoutes = require("./routes/battleRoutes");
app.use("/battle", battleRoutes);


io.on('connection', (socket) => {
  console.log('hello, a user has connected');
});



//const PORT = process.env.PORT || 5000;

server.listen(5000, () => {
  console.log(`Server running on port 5000`);
});
