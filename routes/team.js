const fs = require("fs");
const path = require("path");

var express = require("express");
var router = express.Router();

router.get("/", function (req, res, next) {
    if (res.locals._primaryNavItems && res.locals._primaryNavItems["/team"])
        res.locals._primaryNavItems["/team"].active = true;

    let contentFilePath = path.join(req.app.get("root"), "content/team.json");
    fs.readFile(contentFilePath, (error, content) => {
        if (error) {
            res.locals.message = "File Access Error";
            res.locals.description = `Unable to read '${contentFilePath}'`;
            res.locals.stack = Error().stack;
            res.status(500);
            res.render("error");
            return;
        }

        res.render("team", JSON.parse(content));
    });
});

module.exports = router;
