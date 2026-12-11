
const express = require("express");

const router = express.Router();


const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");

const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js");


// SIGNUP
router.route("/signup")
.get(userController.renderSignupform)
.post(
  wrapAsync(async (req, res, next) => {
    
    try {
      let { username, email, password } = req.body;

      const newUser = new User({ email, username });
      const registeredUser = await User.register(newUser, password);

      req.login(registeredUser, (err) => {
        if (err) return next(err);

        req.flash("success", "You are logged in now");
        res.redirect("/listings");
      });

    } catch (e) {
    console.log("SIGNUP ERROR:", e);

    if (e.name === "UserExistsError") {
        req.flash("error", "Username already registered. Please login.");
    } else {
        req.flash("error", e.message);
    }

    return res.redirect("/signup");
}
  })
);


// LOGIN
router.route("/login")
.get((req, res) => {
  res.render("users/login.ejs");
})
.post(
  saveRedirectUrl,
  
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  
  userController.afterlogin
);

// LOGOUT
router.get("/logout", userController.logout);


module.exports = router;
