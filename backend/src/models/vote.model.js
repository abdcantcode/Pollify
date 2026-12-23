import mongoose, { Schema } from "mongoose";

const voteSchema = new Schema(
  {
    poll: { type: Schema.Types.ObjectId, ref: "Poll", required: true },
    option: { type: String, required: true, trim: true },
    voter: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

// one vote per user per poll
voteSchema.index({ poll: 1, voter: 1 }, { unique: true });

export const Vote = mongoose.model("Vote", voteSchema);
