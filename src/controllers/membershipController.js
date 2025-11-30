const { addError } = require("../utils/errorMap");
const { checkProfile } = require("../utils/auth");

function addMember(req, res) {
  const dtoIn = req.body;
  const uuAppErrorMap = {};

  if (!dtoIn.listId || typeof dtoIn.listId !== "string") {
    addError(
      uuAppErrorMap,
      "membership/addMember/invalidListId",
      "error",
      "listId is required and must be string"
    );
  }

  if (!dtoIn.uuIdentity || typeof dtoIn.uuIdentity !== "string") {
    addError(
      uuAppErrorMap,
      "membership/addMember/invalidUuIdentity",
      "error",
      "uuIdentity is required and must be string"
    );
  }

  if (
    !checkProfile(
      req,
      ["Owner"],
      uuAppErrorMap,
      "membership/addMember/authFailed"
    )
  ) {
    return res.status(403).json({ uuAppErrorMap });
  }

  const dtoOut = {
    awid: "shopping-list-app-awid-001",
    id: "membership-0003",
    listId: dtoIn.listId,
    uuIdentity: dtoIn.uuIdentity,
    role: "member",
    uuAppErrorMap
  };

  res.json(dtoOut);
}

module.exports = {
  addMember
};
