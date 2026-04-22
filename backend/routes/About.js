import express from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import { getAboutSettings, updateAboutImages, updateAboutContent } from "../controller/About.js";

const router = express.Router();

router.get("/", getAboutSettings);

router.use(authenticate);
router.use(authorize(["ADMIN"]));

router.put(
  "/images",
  upload.fields([
    { name: "hero_image", maxCount: 1 },
    { name: "mission_image", maxCount: 1 },
    { name: "team_image", maxCount: 1 },
  ]),
  updateAboutImages
);

router.put("/content", upload.any(), updateAboutContent);

export default router;
