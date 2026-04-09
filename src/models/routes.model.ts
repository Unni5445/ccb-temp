import mongoose, { Types } from "mongoose";

const routeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required:true
    },
    shops: [
      {
        type: Types.ObjectId,
        ref: "Shop",
      },
    ],
    sets:{
        type: [
          [
            {
              type: Types.ObjectId,
              ref: "Shop",
            },
          ],
        ],
        default: [[], [], [], [], [], [], []]
      }
  },
  {
    timestamps: true,
  }
);

const Route = mongoose.model("Route", routeSchema);
export default Route;
