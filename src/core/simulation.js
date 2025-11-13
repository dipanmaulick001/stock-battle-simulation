console.log("1) REQUIRE DEFAULT:", require("../utils/api"));
console.log("2) REQUIRE WITH .JS:", require("../utils/api.js"));
console.log("3) REQUIRE ABSOLUTE:", require("/home/dipan/projects/stock-battle/src/utils/api.js"));
console.log("4) SIMULATION FILE:", __filename);



let stocks = [];
let tickCount = 0;
let isRunning = false;
let intervalId = null;

const { getStockPrice } = require("/home/dipan/projects/stock-battle/src/utils/api.js");


async function startBattle(io) {
    if (isRunning){
        console.log("Battle has already started")
        return;
    }
    isRunning = true;
    tickCount = 0

    stocks = [
        {symbol : "AAPL" , name : "Apple"},
        {symbol : "GOOGL" , name : "Google"},
        {symbol : "TSLA", name : "Tesla"},
        {symbol : "MSFT" , name : "Microsoft" },
        {symbol : "AMZN" , name : "Amazon"},
        {symbol : "NVDA" , name : "Nvidia"}
    ]

    //fetching initial prices 
    for (let stock of stocks){
        const price = await getStockPrice(stock.symbol)
        if (price) {
            stock.startPrice = price;
            stock.currentPrice = price;

        }else {
            stock.startPrice = 100;
            stock.currentPrice = 100
        }
    }

    console.table(
        stocks.map( function (s) {
            return{
                Symbol : s.symbol,
                Name : s.name,
                Price : s.startPrice
            };
    })
);

intervalId = setInterval(function () {
    tick(io);
}, 5000);

   
}

async function tick(io) {
  tickCount++;

  console.log(`[TICK ${tickCount}] Updating prices....`);

  // update stock prices
  for (let stock of stocks) {
    const price = await getStockPrice(stock.symbol);
    if (price) stock.currentPrice = price;
  }

  // show table in console
  console.table(
    stocks.map(s => ({
      Symbol: s.symbol,
      Name: s.name,
      Price: s.currentPrice
    }))
  );

  // ---- LIVE LEADERBOARD LOGIC ----
  const leaderboard = stocks
    .map(stock => {
      const growth =
        ((stock.currentPrice - stock.startPrice) / stock.startPrice) * 100;

      return {
        symbol: stock.symbol,
        name: stock.name,
        price: stock.currentPrice,
        growth: Number(growth.toFixed(2))
      };
    })
    .sort((a, b) => b.growth - a.growth);

  io.emit("leaderboard", leaderboard);

  console.table(leaderboard);

  // tick event
  io.emit("tick", {
    tickCount,
    stocks
  });

  if (tickCount >= 30) {
    stopBattle(io);
  }
}




async function stopBattle(io) {
    clearInterval(intervalId)
    isRunning = false;

    let results=[]


    //calculate growthfor each stock
    for (let stock of stocks){
        let growth = ((stock.currentPrice - stock.startPrice)/stock.startPrice) * 100;
        let result = {
            Symbol : stock.symbol,
            Name : stock.name,
            startPrice : stock.startPrice,
            currentPrice : stock.currentPrice,
            growth : growth.toFixed(2)
        }
        results.push(result)
    }

    //find the winner 
    const winner = results.reduce(function ( prev , curr){
        const prevGrowth = parseFloat(prev.growth);
        const currGrowth = parseFloat(curr.growth);

        return currGrowth > prevGrowth ? curr:prev ;
    });

    console.table(results);

    console.log(`Winner:  ${winner.Name} (${winner.Symbol})  +${winner.growth}%`);

    io.emit("winner" , winner)

    

}
module.exports = {startBattle , stopBattle }