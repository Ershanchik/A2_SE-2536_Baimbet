const fs=require('fs/promises');
const path=require('path');
const crypto=require('crypto');
const DATA_FILE=path.join(__dirname, '..', '..', 'data', 'movies.json');
const MIN_YEAR=1888;
const ALLOWED_FIELDS=['title', 'genre', 'year', 'rating'];
const REQUIRED_FIELDS=['title', 'genre'];
async function ensureDataFile(){
  try{
    await fs.access(DATA_FILE);
  } catch{
    await fs.mkdir(path.dirname(DATA_FILE),{ recursive: true });
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
  }
}
async function readAll(){
  await ensureDataFile();
  const text=await fs.readFile(DATA_FILE,'utf8');
  const movies=JSON.parse(text);
  if(!Array.isArray(movies)){throw new Error('movies.json must contain a JSON array');}
  return movies;
}
async function writeAll(movies){
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(movies, null, 2) + '\n', 'utf8');
}
function checkField(field, value, errors){
  switch(field){
    case 'title':
    case 'genre':
      if(typeof value !== 'string' || value.trim() === ''){
        errors.push(`${field} must be a non-empty string`);
        return undefined;
      }
      return value.trim();
    case 'year':{
      const currentYear=new Date().getFullYear();
      if(!Number.isInteger(value) || value < MIN_YEAR || value > currentYear){
        errors.push(`year must be an integer between ${MIN_YEAR} and ${currentYear}`);
        return undefined;
      }
      return value;
    }
    case 'rating':
      if(typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 10){
        errors.push('rating must be a number between 0 and 10');
        return undefined;
      }
      return value;
    default:
      return undefined;
  }
}
function validateMovie(body, partial=false){
  const errors=[];
  const data={};
  for(const field of ALLOWED_FIELDS){
    if(!Object.hasOwn(body, field)){
      if(!partial && REQUIRED_FIELDS.includes(field)){errors.push(`${field} is required`);}
      continue;
    }
    const value=checkField(field, body[field], errors);
    if(value !== undefined){data[field]=value;}
  }
  if(partial && !ALLOWED_FIELDS.some((field) => Object.hasOwn(body, field))){
    errors.push(`at least one of these fields must be provided: ${ALLOWED_FIELDS.join(', ')}`);
  }
  return { errors, data };
}
async function findAll(genre){
  const movies=await readAll();
  if(genre === undefined){return movies;}
  return movies.filter((movie) => movie.genre.toLowerCase() === String(genre).toLowerCase());
}
async function findById(id){
  const movies=await readAll();
  return movies.find((movie) => movie.id === id);
}
async function create(data){
  const now=new Date().toISOString();
  const movie={ id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
  const movies=await readAll();
  movies.push(movie);
  await writeAll(movies);
  return movie;
}
async function replace(id, data){
  const movies=await readAll();
  const index=movies.findIndex((movie) => movie.id === id);
  if(index === -1){return undefined;}
  const old=movies[index];
  movies[index]={
    id: old.id,
    ...data,
    createdAt: old.createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(movies);
  return movies[index];
}
async function update(id, data){
  const movies=await readAll();
  const index=movies.findIndex((movie) => movie.id === id);
  if(index === -1){return undefined;}
  movies[index]={ ...movies[index], ...data, updatedAt: new Date().toISOString() };
  await writeAll(movies);
  return movies[index];
}
async function remove(id){
  const movies=await readAll();
  const index=movies.findIndex((movie) => movie.id === id);
  if(index === -1){return undefined;}
  const removed=movies.splice(index, 1)[0];
  await writeAll(movies);
  return removed;
}
module.exports={validateMovie, findAll, findById, create, replace, update, remove};
