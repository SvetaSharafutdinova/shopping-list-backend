import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    listId: { type: mongoose.Schema.Types.ObjectId, ref: "ShoppingList", required: true },
    name: { type: String, required: true, trim: true },
    isDone: { type: Boolean, default: false }
  },
  { timestamps: true }
);

itemSchema.index({ listId: 1 });

export default mongoose.model("Item", itemSchema);
