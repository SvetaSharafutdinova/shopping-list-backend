function createError(type, message, paramMap = {}) {
    return { type, message, paramMap };
  }
  
  function addError(errorMap, code, type, message, paramMap = {}) {
    errorMap[code] = createError(type, message, paramMap);
  }
  
  module.exports = {
    createError,
    addError
  };
  