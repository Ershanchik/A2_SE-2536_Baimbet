const ENDPOINTS=[
  { method: 'GET', path: '/', description: 'API information' },
  { method: 'GET', path: '/api/movies', description: 'List all movies, optional filter ?genre=<value>' },
  { method: 'GET', path: '/api/movies/:id', description: 'Get one movie' },
  { method: 'POST', path: '/api/movies', description: 'Create a movie' },
  { method: 'PUT', path: '/api/movies/:id', description: 'Replace a movie' },
  { method: 'PATCH', path: '/api/movies/:id', description: 'Update only the fields sent' },
  { method: 'DELETE', path: '/api/movies/:id', description: 'Delete a movie' },
];
function getInfo(req, res){
  res.json({
    data:{
      fullName: 'Yerulan Baimbet',
      group: 'SE-2536',
      variant: 2,
      resource: 'Movies',
      endpoints: ENDPOINTS,
    },
  });
}
module.exports={getInfo};
