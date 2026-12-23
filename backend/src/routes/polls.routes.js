import { Router } from "express";
import {
  createPoll,
  getMyPolls,
  getPollById,
  deletePoll,
  votePoll,
  getPollStats,
} from "../controllers/polls.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").post(createPoll);
router.route("/my").get(getMyPolls); // keep above /:id
router.route("/:id").get(getPollById).delete(deletePoll);
router.route("/:id/vote").post(votePoll);
router.route("/:id/stats").get(getPollStats);

export default router;
