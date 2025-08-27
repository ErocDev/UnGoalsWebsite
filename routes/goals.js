const fs = require("fs");
const path = require("path");

var express = require("express");
var router = express.Router();

router.get("", function (req, res, next) {
    res.redirect("/goals/clean-water-and-sanitation");
});

router.get("/:goal", function (req, res, next) {
    if (res.locals._primaryNavItems && res.locals._primaryNavItems["/goals"])
        res.locals._primaryNavItems["/goals"].active = true;

    let navContentFilePath = path.join(req.app.get("root"), "content/goals/nav.json");
    let navPromise = fs.promises.readFile(navContentFilePath).then((content) => {
        res.locals._secondaryNavItems = JSON.parse(content);

        if (
            res.locals._secondaryNavItems &&
            res.locals._secondaryNavItems["/goals/" + req.params.goal]
        )
            res.locals._secondaryNavItems["/goals/" + req.params.goal].active = true;
    });

    let contentFilePath;
    switch (req.params.goal) {
        case "clean-water-and-sanitation":
        case "affordable-and-clean-energy":
        case "climate-action":
            contentFilePath = `content/goals/${req.params.goal}.json`;
            break;

        default:
            next();
            return;
    }

    contentFilePath = path.join(req.app.get("root"), contentFilePath);
    fs.readFile(contentFilePath, async (error, content) => {
        if (error) {
            res.locals.message = "File Access Error";
            res.locals.description = `Unable to read '${contentFilePath}'`;
            res.locals.stack = Error().stack;
            res.status(500);
            res.render("error");
            return;
        }

        try {
            await navPromise;
        } catch {
            console.log(`Unable to read '${navContentFilePath}'`);
        }

        res.render("goals", JSON.parse(content));
    });
});

module.exports = router;
