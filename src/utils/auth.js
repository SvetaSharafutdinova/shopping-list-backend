const { addError } = require("./errorMap");

function profileMiddleware(req, res, next) {
  const profile = req.headers["x-profile"];
  req.profile = profile || "Public";
  next();
}

function checkProfile(req, allowedProfiles, errorMap, errorCode) {
  if (!allowedProfiles.includes(req.profile)) {
    addError(errorMap, errorCode, "error", "Not authorized", {
      profile: req.profile,
      allowedProfiles
    });
    return false;
  }
  return true;
}

module.exports = {
  profileMiddleware,
  checkProfile
};
