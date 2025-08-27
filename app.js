const host = "127.0.0.1";
const port = 8080;

const express = require("express");
const fs = require("fs");
const http = require("http");
const path = require("path");

let app = express();
app.set("root", __dirname);

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "hbs");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(async (req, res, next) => {
    res.locals._path = req.path;

    let navContentFilePath = path.join(req.app.get("root"), "content/nav.json");
    let navPromise = fs.promises.readFile(navContentFilePath).then((content) => {
        res.locals._primaryNavItems = JSON.parse(content);
    });

    let footerContentFilePath = path.join(req.app.get("root"), "content/footer.json");
    let footerPromise = fs.promises.readFile(footerContentFilePath).then((content) => {
        res.locals._footer = JSON.parse(content);
    });

    try {
        await navPromise;
    } catch {
        console.log(`Unable to read '${navContentFilePath}'`);
    }

    try {
        await footerPromise;
    } catch {
        console.log(`Unable to read '${footerContentFilePath}'`);
    }

    next();
});

app.use("/", require("./routes/index"));
app.use("/news", require("./routes/news"));
app.use("/team", require("./routes/team"));
app.use("/goals", require("./routes/goals"));
app.use("/subscribe", require("./routes/subscribe"));

app.use(function (req, res, next) {
    res.locals.message = "Not Found";
    res.locals.stack = Error().stack;
    res.status(404);
    res.render("error");
});

let server = http.createServer(app);
server.listen(port, host, () => {
    console.log(`Server listening on http://${host}:${port}`);
});
