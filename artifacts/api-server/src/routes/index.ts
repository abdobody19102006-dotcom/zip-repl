import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import statsRouter from "./stats";
import memoriesRouter from "./memories";
import timelineRouter from "./timeline";
import galleryRouter from "./gallery";
import guestbookRouter from "./guestbook";
import achievementsRouter from "./achievements";
import countdownRouter from "./countdown";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(statsRouter);
router.use(memoriesRouter);
router.use(timelineRouter);
router.use(galleryRouter);
router.use(guestbookRouter);
router.use(achievementsRouter);
router.use(countdownRouter);

export default router;
