function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => req.body[field] === undefined || req.body[field] === '');
    if (missing.length) return res.status(422).json({ message: 'Missing required fields', details: missing });
    next();
  };
}

module.exports = { requireFields };
