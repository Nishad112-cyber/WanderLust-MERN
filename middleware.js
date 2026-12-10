const Review = require("./models/review");

module.exports.isLoggedin =(req,res,next) =>{
     if(!req.isAuthenticated()){
        req.session.redirectUrl= req.originalUrl;
        req.flash("error", "you must need to login ");
        return res.redirect("/login");
    }
    next();
};

module.exports.isAdmin = (req, res, next) => {

    console.log("Admin check:", {
        username: req.user?.username,
        role: req.user?.role
    });
    
    if (!req.isAuthenticated() || req.user.role !== "admin") {
        req.flash("error", "You don't have permission");
        return res.redirect("/listings");
    }
    next();
};

module.exports.saveRedirectUrl= (req,res,next) =>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl= req.session.redirectUrl;
    }
    next();
}
module.exports.isReviewAuthor = async (req, res, next) => {
  let { reviewId } = req.params;
  let review = await Review.findById(reviewId);

  if (!review) {
    req.flash("error", "Review not found");
    return res.redirect("/listings");
}

  if (
    !review.author.equals(req.user._id) &&
    req.user.role !== "admin"
) {
    req.flash("error", "You are not the author of this review");
    return res.redirect("back");
}

  next();
};