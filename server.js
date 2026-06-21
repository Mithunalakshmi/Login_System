const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const session = require("express-session");
const User = require("./models/User");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(session({
    secret: "mySecretKey",
    resave: false,
    saveUninitialized: false
}));


mongoose.connect("mongodb://127.0.0.1:27017/loginDB")
.then(() => {
    console.log("MongoDB Connected Successfully");
})
.catch((err) => {
    console.log(err);
});

app.post("/register", async (req, res) => {

    const { email, password } = req.body;

    try {

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.send("User already exists!");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.send("Registration Successful!");

    } catch (err) {

        console.log(err);

        res.send("Something went wrong");
    }
});
app.post("/login", async (req, res) => {

    const { email, password } = req.body;

    try {

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("User not found. Please register first.");
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.send("Incorrect password.");
        }

        req.session.user = email;

        res.redirect("/home");

    } catch (err) {

        console.log(err);
        res.send("Something went wrong");
    }
});
app.get("/home", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login.html");
    }

    res.send(`
        <h1>Welcome ${req.session.user}</h1>
        <h2>Login Successful!</h2>
        <a href="/logout">Logout</a>
    `);
});
app.get("/logout", (req, res) => {

    req.session.destroy(() => {

        res.redirect("/login.html");

    });

});
app.listen(3000, () => {
    console.log("Server running on port 3000");
});