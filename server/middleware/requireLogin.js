export function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).send({ error: "You must be logged in" });
  }
  next();
}
