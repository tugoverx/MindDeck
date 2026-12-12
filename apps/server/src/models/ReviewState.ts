import mongoose, { Schema, Types } from "mongoose";

const reviewSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: "User", required: true, index: true },
    card: { type: Types.ObjectId, ref: "Card", required: true, index: true },
    deck: { type: Types.ObjectId, ref: "Deck", required: true, index: true },
    quality: { type: Number, required: true, min: 0, max: 5 },
    reviewedAt: { type: Date, required: true, default: Date.now, index: true },
  },
  { versionKey: false }
);

reviewSchema.index({ user: 1, reviewedAt: -1 });
reviewSchema.index({ user: 1, deck: 1, reviewedAt: -1 });

export default mongoose.models.ReviewState ?? mongoose.model("ReviewState", reviewSchema);
