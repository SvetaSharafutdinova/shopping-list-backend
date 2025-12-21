import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
  {
    listId: { type: mongoose.Schema.Types.ObjectId, ref: "ShoppingList", required: true },
    userId: { type: String, required: true },
    name: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

membershipSchema.index({ listId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Membership", membershipSchema);
