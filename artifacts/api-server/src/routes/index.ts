import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import reposRouter from "./repos";
import contributionsRouter from "./contributions";
import leaderboardRouter from "./leaderboard";
import dashboardRouter from "./dashboard";
import subjectsRouter from "./subjects";
import reactionsRouter from "./reactions";
import groupsRouter from "./groups";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/repos", reposRouter);
router.use("/repos", reactionsRouter);
router.use("/contributions", contributionsRouter);
router.use("/leaderboard", leaderboardRouter);
router.use("/dashboard", dashboardRouter);
router.use("/subjects", subjectsRouter);
router.use("/groups", groupsRouter);
router.use("/notifications", notificationsRouter);

export default router;
