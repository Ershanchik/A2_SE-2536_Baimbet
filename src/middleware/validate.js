const movies=require('../models/movies.model');
const {HttpError}=require('../utils/httpError');
function validate(partial=false){
  return (req, res, next) => {
    const body=req.body;
    if(body === null || typeof body !== 'object' || Array.isArray(body)){
      return next(new HttpError(400, 'Request body must be a JSON object'));
    }
    const {errors, data}=movies.validateMovie(body, partial);
    if(errors.length > 0){
      return next(new HttpError(400, 'Validation failed', errors));
    }
    req.body=data;
    next();
  };
}
module.exports=validate;
