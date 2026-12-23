import mongoose, { Schema } from "mongoose";

const pollSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    options: {
      type: [{ type: String, required: true, trim: true }],
      validate: {
        validator: (options) => options.length >= 2,
        message: "A poll needs at least 2 options",
      },
    },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Poll = mongoose.model("Poll", pollSchema);
