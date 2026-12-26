function logger(req, res, next){
  const startTime=Date.now();
  res.on('finish', () => {
    const duration=Date.now() - startTime;
    console.log(`[${new Date().toISOString()}] ${req.id.slice(0, 8)} ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });
  next();
}
module.exports=logger;
