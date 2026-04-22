import express from "express";
import { getPublicStats } from "../controller/Stats.js";

const router = express.Router();

router.get("/summary", getPublicStats);

export default router;
