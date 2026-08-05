import multer from 'multer';

const storage = multer.memoryStorage();

export const uploadTrack = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
      return;
    }
    cb(new Error('Only audio files are allowed.'));
  },
}).single('audio');
