# Assignment 2 - Web Application Architecture with Express

**Student:** Yerulan Baimbet
**Group:** SE-2536
**Course:** Web Technologies 2 (Back End)
**Last digit of student ID / variant:** 2 - **Movies** (`/api/movies`, filter by `genre`)

## Project description

The Movies API from Assignment 1, rebuilt with Express 5 in an MVC-style structure. Routes, controllers, models and middleware live in separate folders, and logging, request IDs, validation, 404 handling and error handling are written by hand as custom middleware. Data is stored in `data/movies.json`.

## Technologies

- Node.js 22 or newer (CommonJS modules)
- Express 5 (the only runtime package)
- Built-in modules: `fs/promises`, `path`, `crypto`
- Postman for testing, Git and GitHub for version control

## Installation

```bash
npm install
```

## Run the server

```bash
npm start
```

The server listens on `process.env.PORT`, or on port `3000` if it is not set.

## Development mode

```bash
npm run dev
```

This uses `node --watch`, so the server restarts when a file changes.

## Endpoints

| Method | Path | Middleware | Success | Errors |
|---|---|---|---|---|
| GET | `/` | - | 200, API info | - |
| GET | `/api/movies` | - | 200, list; optional `?genre=<value>` | - |
| GET | `/api/movies/:id` | - | 200 | 404 |
| POST | `/api/movies` | validation | 201 + `Location` header | 400 |
| PUT | `/api/movies/:id` | validation (all fields) | 200 | 400, 404 |
| PATCH | `/api/movies/:id` | validation (fields sent) | 200 | 400, 404 |
| DELETE | `/api/movies/:id` | - | 204, empty body | 404 |
| any | known path, unsupported method | - | - | 405 + `Allow` header |
| any | any other path | - | - | 404 |

Validation runs before the controller, so an invalid body returns 400 even when the id does not exist.

## Movie fields

| Field | Type | Rules |
|---|---|---|
| `title` | string | required, not empty |
| `genre` | string | required, not empty |
| `year` | integer | optional, from 1888 to the current year |
| `rating` | number | optional, from 0 to 10 |
| `id`, `createdAt`, `updatedAt` | set by the server | values sent by the client are ignored |

## Project structure

```text
assignment2-movies/
├── src/
│   ├── app.js                       # creates the app, registers middleware and routes
│   ├── server.js                    # reads PORT and starts the app
│   ├── routes/
│   │   ├── info.routes.js           # GET /
│   │   └── movies.routes.js         # /api/movies
│   ├── controllers/
│   │   ├── info.controller.js
│   │   └── movies.controller.js
│   ├── models/
│   │   └── movies.model.js          # data access and validation rules
│   ├── middleware/
│   │   ├── requestId.js
│   │   ├── logger.js
│   │   ├── validate.js
│   │   ├── methodNotAllowed.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   └── utils/
│       └── httpError.js             # error class with an HTTP status
├── data/
│   └── movies.json                  # 7 sample movies
├── postman/
│   └── assignment2.postman_collection.json
├── package.json
├── .gitignore
└── README.md
```

## Architecture

Every request first passes through the request ID middleware, the logger and `express.json()`, which fills `req.body`. Then the router in `app.js` picks the info router or the movies router by path, and the movies router matches the method and runs its chain: the validation middleware for POST, PUT and PATCH, then a controller function. The controller reads `req`, calls the model, chooses the status code and sends the JSON response. The model is the only layer that touches `data/movies.json` and it knows nothing about `req` or `res`. If no route matches, the not-found middleware runs, and any error thrown anywhere (including in async code) ends up in the single error handler registered last.

Middleware order in `app.js`: request ID, logger, `express.json()`, info route and movies router, not-found, error handler.

## What Express replaced

- **Routing.** `findRoute` and `route` in `router.js` (splitting the path into segments, choosing a handler by method) are now `express.Router()` with `router.route('/:id').get(...).put(...)`.
- **Body parsing.** `readBody` and `parseBody` (collecting chunks from the request stream and calling `JSON.parse`) are now `express.json()`, which fills `req.body`.
- **Query and URL parameters.** `new URL(...)` with `searchParams` and `segments[2]` are now `req.query` and `req.params.id`.
- **Sending responses.** `sendJson` (headers, `JSON.stringify`, `res.end`) is now `res.status(...).json(...)`.
- **Error handling.** The big `try/catch` in `server.js` is now one error-handling middleware `(err, req, res, next)`, and Express 5 passes errors from async functions to it automatically.
- **405 handling.** The `Allow` header logic is now `router.route(path)` with `.all()`.

## curl examples

```bash
curl http://localhost:3000/
curl http://localhost:3000/api/movies
curl "http://localhost:3000/api/movies?genre=sci-fi"
curl http://localhost:3000/api/movies/<id>
curl -i -X POST http://localhost:3000/api/movies \
  -H "Content-Type: application/json" \
  -d '{"title":"Dune","genre":"Sci-Fi","year":2021,"rating":8.0}'
curl -X PUT http://localhost:3000/api/movies/<id> \
  -H "Content-Type: application/json" \
  -d '{"title":"Dune: Part One","genre":"Adventure","year":2021,"rating":8.1}'
curl -X PATCH http://localhost:3000/api/movies/<id> \
  -H "Content-Type: application/json" \
  -d '{"rating":9.5}'
curl -i -X DELETE http://localhost:3000/api/movies/<id>
```

On Windows PowerShell use `curl.exe` and put the JSON in a file (`-d "@body.json"`), or use Postman.

## Response examples

One movie (`200`, `201`):

```json
{
  "data": {
    "id": "3f1c2a9e-7b4d-4c1e-9a2f-5d8e6b7c0a11",
    "title": "Inception",
    "genre": "Sci-Fi",
    "year": 2010,
    "rating": 8.8,
    "createdAt": "2026-12-20T10:15:30.000Z",
    "updatedAt": "2026-12-20T10:15:30.000Z"
  }
}
```

A list (`200`): `{ "count": 2, "data": [ ... ] }`

Validation error (`400`):

```json
{
  "error": {
    "status": 400,
    "message": "Validation failed",
    "details": ["title is required", "rating must be a number between 0 and 10"]
  }
}
```

Invalid JSON (`400`):

```json
{
  "error": { "status": 400, "message": "Invalid JSON in request body" }
}
```

Not found (`404`), method not allowed (`405`, with header `Allow: GET, POST`):

```json
{
  "error": { "status": 404, "message": "Movie not found" }
}
```

Server error (`500`) - no stack trace for the client; the stack is only logged on the server:

```json
{
  "error": {
    "status": 500,
    "message": "Internal server error",
    "requestId": "a1b2c3d4-0000-4000-8000-000000000000"
  }
}
```

## Request ID and logging

Every response has an `X-Request-Id` header. Every request is logged when the response is finished, with the first 8 characters of the request ID:

```text
[2026-12-20T10:15:30.000Z] a1b2c3d4 POST /api/movies 201 - 12ms
```

## How data is stored

All movies are kept in `data/movies.json` as a JSON array. Only `src/models/movies.model.js` reads and writes the file, with `fs/promises` and `async/await`. If the file is missing, it is created with `[]`. Every change is written immediately, so the data survives a restart.

## Testing with Postman

1. Start the server: `npm start`.
2. In Postman choose **Import** and select `postman/assignment2.postman_collection.json`.
3. The collection variable `baseUrl` is already set to `http://localhost:3000`.
4. Run the requests in order (or use the Collection Runner). The POST request saves the new movie id into `movieId`, and the next requests use it.
5. The `Error cases` folder has: invalid JSON (400), validation error (400), movie not found (404), unsupported method (405), unknown path (404).

## AI usage statement

AI was used while developing and checking this project. I used Claude (Anthropic) to generate the first version of the code, the Postman collection and this README, and to run and review the tests. I read and checked the code and I can explain every file.
