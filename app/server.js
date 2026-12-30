const express = require("express");
const { MongoClient } = require("mongodb");

const host = process.env.DB_HOST || "localhost";
const password = process.env.DB_PASSWORD;
const url = `mongodb://root:${password}@${host}:27017`;

let client;
// connect on first use; if MongoDB is not reachable, try again next time
async function db() {
  if (!client) {
    const c = new MongoClient(url, { serverSelectionTimeoutMS: 2000 });
    await c.connect();
    client = c;
  }
  return client.db("app");
}

const app = express();

app.get("/", async (req, res) => {
  const visits = (await db()).collection("visits");
  await visits.insertOne({ at: new Date() });
  const count = await visits.countDocuments();
  res.send(`Hello! This page has ${count} visits`);
});

// liveness: is the Node.js process alive?
app.get("/health", (req, res) => res.send("ok"));

// readiness: can the app reach MongoDB?
app.get("/ready", async (req, res) => {
  try {
    await (await db()).command({ ping: 1 });
    res.send("ready");
  } catch (e) {
    res.status(503).send("not ready");
  }
});

app.listen(3000, () => console.log("Listening on port 3000"));