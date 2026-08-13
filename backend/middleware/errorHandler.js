// Catches anything thrown/passed to next(err) in the routes below
// and turns it into a clean JSON response instead of a stack trace.
function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(", ") });
  }

  if (err.code === 11000) {
    return res.status(400).json({ message: "That email is already registered." });
  }

  res.status(err.statusCode || 500).json({
    message: err.message || "Something went wrong on our end. Please try again.",
  });
}

module.exports = errorHandler;
