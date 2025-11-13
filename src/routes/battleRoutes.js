const express = require("express");
const router = express.Router();

const { startBattle, stopBattle } = require("../core/simulation");

router.post("/start" , function(req , res){
    const io = req.app.get("io");
    startBattle(io);
    res.send("Battle started ")
})

router.post("/stop" , function( req , res){
    const io = req.app.get("io");
    stopBattle(io);
    res.send("Battle has ended");
})

module.exports = router ;
