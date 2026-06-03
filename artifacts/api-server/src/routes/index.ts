import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import reposRouter from "./repos";
import contributionsRouter from "./contributions";
import leaderboardRouter from "./leaderboard";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/repos", reposRouter);
router.use("/contributions", contributionsRouter);
router.use("/leaderboard", leaderboardRouter);
router.use("/dashboard", dashboardRouter);

export default router;
