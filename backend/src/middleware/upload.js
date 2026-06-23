const path = require('path');
const multer = require('multer');

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const base = path.join(__dirname, '..', '..', '..', 'uploads');
    const folder = file.fieldname === 'profile_photo' ? 'profile_photos' : file.fieldname === 'certificate' ? 'certificates' : 'session_files';
    cb(null, path.join(base, folder));
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`);
  }
});

module.exports = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } });
