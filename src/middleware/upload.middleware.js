const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, AVIF and WebP images are allowed"));
    }
  },
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

const uploadImages = upload.array("images", 5);

module.exports = uploadImages;
