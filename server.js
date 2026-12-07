// loading express, path, and cors
var express = require('express');
var path = require("path");
var cors = require('cors');

// loading the database details from the config.env file
require("dotenv").config({ path: "./config.env" });

// conntecting to the database and finds the database named 'afterschool'
const { MongoClient , ObjectId } = require("mongodb");

//builds the connection string to connect to the database using the details in the config.env file
const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" + process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);

// the afterschool database on the MongoDB atlas server
const db = client.db("afterschool");

var app = express();

// lets the frontend send requesrts to this server 
app.use(cors());

// lets the frontend send JSON data in the body of requests to this server
// stringify used in the frontend to convert the JavaScript object
app.use(express.json());

// logs the request method and url to th console for every request
app.use(function(request, response, next) {
    console.log(request.method + " request to " + request.url);
    next();
});

// sends the images to the frontend when requested
var imagePath = path.resolve(__dirname, "images");
app.use("/images", express.static(imagePath));

// sends a 404 error message if there is an error
app.use("/images", function(request, response) {
    response.status(404).send("Image not found!");
});

// returns all lessons as JSON (GET /lessons)
app.get("/lessons", async function(request, response) {
    let results = await db.collection("lesson").find({}).toArray();
    response.json(results);
});

// saves a new order to the database (POST /orders)
app.post("/orders", async function(request, response) {
    let order = request.body;
    console.log("New order: " + order.name + ", " + order.phone + ", lessons: " + order.lessonIDs + ", spaces: " + order.spaces);
    let result = await db.collection("order").insertOne(order);
    response.json(result);
});

// updates a lesson in the database (PUT /lessons/:id)
app.put("/lessons/:id", async function(request, response) {
    let query = {_id: new ObjectId(request.params.id) };
    let updates = { $set: request.body };
    let result = await db.collection("lesson").updateOne(query, updates);
    response.json(result);
});

// returns how many spaces of a lesson have been bought (GET /enrolment/:lessonid)
app.get("/enrolment/:lessonid", async function(request, response) {
    let lessonID = Number(request.params.lessonid);
    let orders = await db.collection("order").find({}).toArray();
    let enrolment = 0;
    for (let i = 0; i < orders.length; i++) {
        // skips orders with no lessonIDs to prevent the server from crashing
        let ids = orders[i].lessonIDs || [];
        for (let j = 0; j < ids.length; j++) {
            if (ids[j] == lessonID) {
                enrolment++;
            }
        }
    }
    response.json({ lessonID: lessonID, enrolment: enrolment });
});

// uses render's port when its deployed or otherwise uses port 3000
const port = process.env.PORT || 3000;
app.listen(port, function() {
    console.log("App started on port " + port);
});