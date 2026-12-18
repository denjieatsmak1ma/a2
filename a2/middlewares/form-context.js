// Tells the error handler which form to re-render (with errors and entered values)
// when a POST fails with 400 or 409.
module.exports = (build) => (req, res, next) => {
  req.formContext = { view: 'books/form', locals: build(req) };
  next();
};
