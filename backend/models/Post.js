const mongoose = require('mongoose');

// Post schema — second of the two collections used
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      trim: true,
      maxlength: [1000, 'Post content cannot exceed 1000 characters'],
      default: '',
    },
    imageUrl: {
      type: String,
      default: '', // Cloudinary URL
    },
    imagePublicId: {
      type: String,
      default: '', // Cloudinary public_id for deletion
    },
    likes: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: { type: String },
      },
    ],
    comments: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        username: { type: String },
        text: {
          type: String,
          required: true,
          maxlength: [300, 'Comment cannot exceed 300 characters'],
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Ensure at least text or image is present
postSchema.pre('validate', function (next) {
  if (!this.content && !this.imageUrl) {
    this.invalidate('content', 'Post must have either text content or an image');
  }
  next();
});

module.exports = mongoose.model('Post', postSchema);
