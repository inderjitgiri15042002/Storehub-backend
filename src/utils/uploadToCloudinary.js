const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

const uploadToCloudinary = async (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result.secure_url);
      },
    );

    const readableStream = Readable.from(buffer);

    readableStream.on("error", reject);
    uploadStream.on("error", reject);

    readableStream.pipe(uploadStream);
  });
};

module.exports = uploadToCloudinary;
