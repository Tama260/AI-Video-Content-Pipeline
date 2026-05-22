import { Router } from "express";
import { connectMongoDB } from "../lib/mongodb";
import { Project } from "../models/project";
import { generateVideoScripts } from "../services/groq";
import { logger } from "../lib/logger";

const router = Router();

router.post("/projects", async (req, res) => {
  await connectMongoDB();

  const { topic, targetAudience, contentType, referenceVideo } = req.body as {
    topic: string;
    targetAudience: string;
    contentType: "tiktok" | "youtube" | "both";
    referenceVideo?: string;
  };

  if (!topic || !targetAudience || !contentType) {
    res.status(400).json({ error: "topic, targetAudience, and contentType are required" });
    return;
  }

  if (!["tiktok", "youtube", "both"].includes(contentType)) {
    res.status(400).json({ error: "contentType must be tiktok, youtube, or both" });
    return;
  }

  const project = await Project.create({
    topic,
    targetAudience,
    contentType,
    referenceVideo: referenceVideo || "",
    status: "generating",
    videos: [],
  });

  res.status(202).json({ projectId: project._id, status: "generating" });

  (async () => {
    try {
      const videos = await generateVideoScripts({
        topic,
        targetAudience,
        contentType,
        referenceVideo,
      });

      await Project.findByIdAndUpdate(project._id, {
        status: "completed",
        videos,
      });

      logger.info({ projectId: project._id }, "Project generation completed");
    } catch (err) {
      logger.error({ err, projectId: project._id }, "Project generation failed");
      await Project.findByIdAndUpdate(project._id, {
        status: "failed",
        errorMessage: err instanceof Error ? err.message : "Unknown error",
      });
    }
  })();
});

router.get("/projects", async (_req, res) => {
  await connectMongoDB();
  const projects = await Project.find()
    .sort({ createdAt: -1 })
    .select("-videos")
    .lean();
  res.json(projects);
});

router.get("/projects/:id", async (req, res) => {
  await connectMongoDB();
  const project = await Project.findById(req.params["id"]).lean();
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(project);
});

router.delete("/projects/:id", async (req, res) => {
  await connectMongoDB();
  const project = await Project.findByIdAndDelete(req.params["id"]);
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json({ success: true });
});

export default router;
