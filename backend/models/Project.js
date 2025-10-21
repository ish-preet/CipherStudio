const mongoose = require("mongoose");

// Schema for individual files in the project
const FileSchema = new mongoose.Schema({
  path: {
    type: String,
    required: true,
    trim: true // removes any leading/trailing spaces
  },
  content: {
    type: String,
    default: ""
  }
});

// Main Project schema
const ProjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false // optional (for now)
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    files: {
      type: [FileSchema],
      default: [] // ensures files is always an array
    }
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Project", ProjectSchema);
