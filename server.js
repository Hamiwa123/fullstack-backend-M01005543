var express = require('express');
var path = require("path");
var cors = require('cors');

require("dotenv").config({ path: "./config.env" });
const { MongoClient , ObjectId } = require("mongodb");

const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" + process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);
const db = client.db("afterschool");

var app = express();
app.use(cors());
app.use(express.json());

app.use(function(request, response, next) {
    console.log(request.method + " request to " + request.url);
    next();
});

var imagePath = path.resolve(__dirname, "images");
app.use("/images", express.static(imagePath));

app.use("/images", function(request, response) {
    response.status(404).send("Image not found!");
});

app.get("/lessons", async function(request, response) {
    let results = await db.collection("lesson").find({}).toArray();
    response.json(results);
});

app.post("/orders", async function(request, response) {
    let order = request.body;
    console.log("New order: " + order.name + ", " + order.phone + ", lessons: " + order.lessonIDs + ", spaces: " + order.spaces);
    let result = await db.collection("order").insertOne(order);
    response.json(result);
});

app.put("/lessons/:id", async function(request, response) {
    let query = {_id: new ObjectId(request.params.id) };
    let updates = { $set: request.body };
    let result = await db.collection("lesson").updateOne(query, updates);
    response.json(result);
});

const port = process.env.PORT || 3000;
app.listen(port, function() {
    console.log("App started on port " + port);
});