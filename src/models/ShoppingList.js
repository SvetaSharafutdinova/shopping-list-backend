import mongoose from "mongoose";

const shoppingListSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    ownerId: { type: String, required: true },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("ShoppingList", shoppingListSchema);
