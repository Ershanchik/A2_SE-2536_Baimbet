const movies=require('../models/movies.model');
const {HttpError}=require('../utils/httpError');
async function list(req, res){
  const data=await movies.findAll(req.query.genre);
  res.json({ count: data.length, data });
}
async function getOne(req, res){
  const movie=await movies.findById(req.params.id);
  if(!movie){throw new HttpError(404, 'Movie not found');}
  res.json({ data: movie });
}
async function create(req, res){
  const movie=await movies.create(req.body);
  res.status(201).set('Location', `/api/movies/${movie.id}`).json({ data: movie });
}
async function replace(req, res){
  const movie=await movies.replace(req.params.id, req.body);
  if(!movie){throw new HttpError(404, 'Movie not found');}
  res.json({ data: movie });
}
async function update(req, res){
  const movie=await movies.update(req.params.id, req.body);
  if(!movie){throw new HttpError(404, 'Movie not found');}
  res.json({ data: movie });
}
async function remove(req, res){
  const movie=await movies.remove(req.params.id);
  if(!movie){throw new HttpError(404, 'Movie not found');}
  res.status(204).end();
}
module.exports={list, getOne, create, replace, update, remove};
