const mongoose = require("mongoose");

// Schema for one blog post. Every blog belongs to one user (owner).
const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [300, "Description must be at most 300 characters"],
    },
    image: {
      type: String,
      trim: true,
      default: "images/blog1.svg",
      match: [
        /^(images\/|https?:\/\/)\S+$/,
        "Image must be an images/ path or a full http(s) URL",
      ],
    },
    // Name of the owner, copied from the account when the blog is created
    author: {
      type: String,
      trim: true,
      default: "Nextora Team",
      maxlength: [50, "Author must be at most 50 characters"],
    },
    // The signed-in user who created this blog
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner is required"],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
      },
    },
  }
);

module.exports = mongoose.model("Blog", blogSchema);