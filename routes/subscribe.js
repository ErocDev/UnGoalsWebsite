const validator = require("express-validator");
const fs = require("fs");
const nodemailer = require("nodemailer");
const path = require("path");

var express = require("express");
var router = express.Router();

router.get("/", function (req, res, next) {
    if (res.locals._primaryNavItems && res.locals._primaryNavItems["/subscribe"])
        res.locals._primaryNavItems["/subscribe"].active = true;

    let contentFilePath = path.join(req.app.get("root"), "content/subscribe.json");
    fs.readFile(contentFilePath, (error, content) => {
        if (error) {
            res.locals.message = "File Access Error";
            res.locals.description = `Unable to read '${contentFilePath}'`;
            res.locals.stack = Error().stack;
            res.status(500);
            res.render("error");
            return;
        }

        let pageScripts = ["/scripts/subscribe.js"];

        res.render("subscribe", {
            _scripts: pageScripts,
            ...JSON.parse(content),
        });
    });
});

var transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_LOGIN,
        pass: process.env.EMAIL_PASS,
    },
});

router.post(
    "/",
    validator.body("firstName").trim().notEmpty().isString(),
    validator.body("lastName").trim().notEmpty().isString(),
    validator.body("email").trim().notEmpty().isEmail(),
    validator.body("comment").optional().trim().isString(),
    function (req, res, next) {
        let validationResult = validator.validationResult(req);
        if (!validationResult.isEmpty()) {
            let err = validationResult.errors[0];
            if (err.type == "field") res.status(400).send(`${err.msg} in ${err.path}`);
            else res.sendStatus(400);

            return;
        }

        let firstName = req.body.firstName;
        let lastName = req.body.lastName;
        let email = req.body.email;
        let comment = req.body.comment;

        let emailOptions = {
            from: process.env.EMAIL_LOGIN,
            to: email,
            subject: "You Are Now Subscribed to Our Sustainable Development Goals Newsletter!",
            text: `Dear ${firstName} ${lastName},

Thank you for subscribing to our Sustainable Development Goals newsletter!

Best regards,
Norwich Sustainability Advisory Committee`,
        };

        transporter
            .sendMail(emailOptions)
            .then(() => res.send(`Confirmation email sent to ${email}`))
            .catch((error) => {
                if (!process.env.EMAIL_SERVICE) {
                    console.error("Warning: EMAIL_SERVICE environment variable not set");
                }
                if (!process.env.EMAIL_LOGIN) {
                    console.error("Warning: EMAIL_LOGIN environment variable not set");
                }
                if (!process.env.EMAIL_PASS) {
                    console.error("Warning: EMAIL_PASS environment variable not set");
                }

                console.error(error);

                res.sendStatus(500);
            });
    },
);

module.exports = router;
