console.log(">>> api.js EXECUTED <<<");

const axios = require("axios");
require("dotenv").config();

let cache = {};
let CACHE_TTL = 10000; //lives for 10 seconds 

async function getStockPrice(symbol) {
  const now = Date.now();

  if (cache[symbol] && (now - cache[symbol].time < CACHE_TTL)) {
    return cache[symbol].price;
  }

  try {
    const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.API_KEY}`;
    
    const res = await axios.get(url);
    
    return res.data.c;  //current price

    // save to cache
    cache[symbol] = {
      price,
      time: now
    };

  } catch (err) {
    console.error("Error fetching price:", err.message);
    return null;
  }
}

module.exports = { getStockPrice };
