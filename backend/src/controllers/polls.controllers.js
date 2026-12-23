import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Poll } from "../models/poll.model.js";
import { Vote } from "../models/vote.model.js";

const createPoll = asyncHandler(async (req, res) => {
  const { question, options } = req.body ?? {};

  if (!question?.trim()) {
    throw new ApiError(400, "Question is required");
  }

  if (!Array.isArray(options) || options.some((option) => !option?.trim())) {
    throw new ApiError(400, "Options must be a list with no empty values");
  }

  if (new Set(options.map((option) => option.trim())).size !== options.length) {
    throw new ApiError(400, "Options must be different");
  }

  const poll = await Poll.create({ question, options, owner: req.user._id });

  return res.status(201).json(new ApiResponse(201, poll, "Poll created"));
});

const getMyPolls = asyncHandler(async (req, res) => {
  const polls = await Poll.find({ owner: req.user._id }).sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, polls, "Your polls fetched"));
});

const getPollById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid poll id");
  }

  const poll = await Poll.findById(id);

  if (!poll) {
    throw new ApiError(404, "No such poll exists");
  }

  return res.status(200).json(new ApiResponse(200, poll, "Poll found"));
});

const deletePoll = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid poll id");
  }

  const poll = await Poll.findById(id);

  if (!poll) {
    throw new ApiError(404, "No such poll exists");
  }

  if (!poll.owner.equals(req.user._id)) {
    throw new ApiError(403, "You can only delete your own poll");
  }

  await Vote.deleteMany({ poll: poll._id });
  await poll.deleteOne();

  return res.status(200).json(new ApiResponse(200, {}, "Poll deleted"));
});

const votePoll = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const option = req.body?.option?.trim();

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid poll id");
  }

  const poll = await Poll.findById(id);

  if (!poll) {
    throw new ApiError(404, "No such poll exists");
  }

  if (!poll.options.includes(option)) {
    throw new ApiError(400, "That option is not in this poll");
  }

  try {
    const vote = await Vote.create({ poll: poll._id, option, voter: req.user._id });

    return res.status(201).json(new ApiResponse(201, vote, "Vote cast"));
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "You have already voted on this poll");
    }
    throw error;
  }
});

const getPollStats = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid poll id");
  }

  const poll = await Poll.findById(id);

  if (!poll) {
    throw new ApiError(404, "No such poll exists");
  }

  if (!poll.owner.equals(req.user._id)) {
    throw new ApiError(403, "You can only see stats for your own poll");
  }

  const grouped = await Vote.aggregate([
    { $match: { poll: poll._id } },
    { $group: { _id: "$option", count: { $sum: 1 } } },
  ]);

  const counts = new Map(grouped.map((item) => [item._id, item.count]));

  const results = poll.options.map((option) => ({
    option,
    count: counts.get(option) ?? 0,
  }));

  const totalVotes = results.reduce((sum, item) => sum + item.count, 0);

  return res
    .status(200)
    .json(new ApiResponse(200, { question: poll.question, totalVotes, results }, "Stats fetched"));
});

export {
  createPoll,
  getMyPolls,
  getPollById,
  deletePoll,
  votePoll,
  getPollStats,
};
