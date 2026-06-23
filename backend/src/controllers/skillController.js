const pool = require('../config/db');

exports.create = async (req, res, next) => {
  try {
    const [result] = await pool.execute('INSERT INTO ss_skills (name,category,description,level,experience,created_by) VALUES (?,?,?,?,?,?)', [req.body.name, req.body.category, req.body.description, req.body.level, req.body.experience, req.user.id]);
    res.status(201).json({ id: result.insertId });
  } catch (error) { next(error); }
};

exports.list = async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM ss_skills ORDER BY popularity_score DESC, name ASC');
    res.json(rows);
  } catch (error) { next(error); }
};

exports.addUserSkill = async (req, res, next) => {
  try {
    await pool.execute('REPLACE INTO ss_user_skills (user_id,skill_id,type,level,experience) VALUES (?,?,?,?,?)', [req.user.id, req.body.skill_id, req.body.type, req.body.level, req.body.experience]);
    res.json({ message: 'Skill saved' });
  } catch (error) { next(error); }
};

exports.removeUserSkill = async (req, res, next) => {
  try {
    await pool.execute('DELETE FROM ss_user_skills WHERE user_id=? AND skill_id=? AND type=?', [req.user.id, req.params.skillId, req.query.type || 'offered']);
    res.json({ message: 'Skill removed' });
  } catch (error) { next(error); }
};

exports.categories = async (req, res, next) => {
  try { const [rows] = await pool.execute('SELECT category, COUNT(*) total FROM ss_skills GROUP BY category ORDER BY total DESC'); res.json(rows); } catch (error) { next(error); }
};

exports.trending = async (req, res, next) => {
  try { const [rows] = await pool.execute('SELECT * FROM ss_skills ORDER BY popularity_score DESC, created_at DESC LIMIT 12'); res.json(rows); } catch (error) { next(error); }
};
