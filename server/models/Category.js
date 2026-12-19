const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        normalizedName: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: ""
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// A user cannot have duplicate normalized categories
categorySchema.index(
    { userId: 1, normalizedName: 1 },
    { unique: true }
);

module.exports = mongoose.model("Category", categorySchema);