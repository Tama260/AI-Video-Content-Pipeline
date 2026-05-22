import { mongoose } from "../lib/mongodb";

const videoScriptSchema = new mongoose.Schema({
  videoNumber: { type: Number, required: true },
  title: { type: String, required: true },
  tiktokScript: { type: String, required: true },
  youtubeScript: { type: String, required: true },
  visualPrompts: [{ type: String }],
  thumbnailConcept: { type: String, required: true },
  seoMetadata: {
    title: { type: String },
    description: { type: String },
    tags: [{ type: String }],
    hashtags: [{ type: String }],
  },
  productionNotes: { type: String, required: true },
});

const projectSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true },
    targetAudience: { type: String, required: true },
    contentType: {
      type: String,
      enum: ["tiktok", "youtube", "both"],
      required: true,
    },
    referenceVideo: { type: String, default: "" },
    status: {
      type: String,
      enum: ["generating", "completed", "failed"],
      default: "generating",
    },
    videos: [videoScriptSchema],
    errorMessage: { type: String },
  },
  { timestamps: true },
);

export const Project = mongoose.model("Project", projectSchema);
