const fs = require("fs");
const path = require("path");

var express = require("express");
var router = express.Router();

router.post("/", function (req, res, next) {
    let contentFilePath = path.join(req.app.get("root"), "content/news.json");
    fs.readFile(contentFilePath, (error, content) => {
        if (error) {
            res.sendStatus(500);
            return;
        }

        let newsArray = JSON.parse(content);
        res.send(newsArray[0].id);
    });
});

router.post("/:id", function (req, res, next) {
    let contentFilePath = path.join(req.app.get("root"), "content/news.json");
    fs.readFile(contentFilePath, (error, content) => {
        if (error) {
            res.sendStatus(500);
            return;
        }

        let newsArray = JSON.parse(content);
        let news = newsArray.find((news) => news.id == req.params.id);
        if (!news) {
            res.sendStatus(400);
            return;
        }

        let index = newsArray.indexOf(news);

        let nextNews = newsArray[index - 1];
        let nextId = nextNews ? nextNews.id : "";

        let previousNews = newsArray[index + 1];
        let previousId = previousNews ? previousNews.id : "";

        res.setHeader("Content-Type", "application/json");
        res.send(JSON.stringify({ nextId: nextId, previousId: previousId, ...news }));
    });
});

module.exports = router;
