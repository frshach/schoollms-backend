const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  myschoolapp: process.env.CLOUDINARY_CLOUD_NAME,
  mongodb+srv://Farisha:admin@cluster0.sh9bn2q.mongodb.net/?appName=Cluster0  : process.env.CLOUDINARY_API_KEY,
  w487-rZfH41o8_k_nN_n5YC3fSg5240d417ca0e69f74cbf42c4d88d95ee: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'schoollms/submissions',
    resource_type: 'auto', // supports pdf, docx, images, etc.
    allowed_formats: ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'zip', 'txt'],
  },
});

const upload = multer({ storage });

module.exports = { cloudinary, upload };
