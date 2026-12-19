// // const mongoose = require("mongoose");

// // const documentSchema = new mongoose.Schema(
// //     {
// //         title: {
// //             type: String,
// //             required: true
// //         },

// //         originalName: {
// //             type: String,
// //             required: true
// //         },

// //         filePath: {
// //             type: String,
// //             required: true
// //         },

// //         mimeType: {
// //             type: String,
// //             required: true
// //         },

// //         fileSize: {
// //             type: Number
// //         },

// //         extractedText: {
// //             type: String,
// //             default: ""
// //         },

// //         documentType: {
// //             type: String,
// //             default: ""
// //         },

// //         categoryId: {
// //             type: mongoose.Schema.Types.ObjectId,
// //             ref: "Category",
// //             required: true
// //         },

// //         userId: {
// //             type: mongoose.Schema.Types.ObjectId,
// //             ref: "User",
// //             required: true
// //         },

// //         classificationConfidence: {
// //             type: Number
// //         },

// //         classificationStatus: {
// //             type: String,
// //             enum: ["classified", "needs_review"],
// //             default: "classified"
// //         }
// //     },
// //     {
// //         timestamps: true
// //     }
// // );

// // module.exports = mongoose.model("Document", documentSchema);



// const mongoose = require("mongoose");

// const riskFindingSchema = new mongoose.Schema(
//     {
//         title: {
//             type: String,
//             required: true
//         },

//         severity: {
//             type: String,
//             enum: ["low", "medium", "high"],
//             required: true
//         },

//         explanation: {
//             type: String,
//             required: true
//         },

//         clause: {
//             type: String,
//             default: ""
//         },

//         recommendation: {
//             type: String,
//             default: ""
//         }
//     },
//     {
//         _id: false
//     }
// );

// const riskAnalysisSchema = new mongoose.Schema(
//     {
//         score: {
//             type: Number,
//             min: 0,
//             max: 100
//         },

//         level: {
//             type: String,
//             enum: ["low", "medium", "high", "not_assessed"]
//         },

//         findings: {
//             type: [riskFindingSchema],
//             default: []
//         },

//         analyzedAt: {
//             type: Date
//         },

//         status: {
//             type: String,
//             enum: ["completed", "failed", "not_assessed"],
//             default: "not_assessed"
//         }
//     },
//     {
//         _id: false
//     }
// );

// const documentSchema = new mongoose.Schema(
//     {
//         title: {
//             type: String,
//             required: true
//         },

//         originalName: {
//             type: String,
//             required: true
//         },

//         filePath: {
//             type: String,
//             required: true
//         },

//         mimeType: {
//             type: String,
//             required: true
//         },

//         fileSize: {
//             type: Number
//         },

//         extractedText: {
//             type: String,
//             default: ""
//         },

//         documentType: {
//             type: String,
//             default: ""
//         },

//         categoryId: {
//             type: mongoose.Schema.Types.ObjectId,
//             ref: "Category",
//             required: true
//         },

//         userId: {
//             type: mongoose.Schema.Types.ObjectId,
//             ref: "User",
//             required: true
//         },

//         classificationConfidence: {
//             type: Number
//         },

//         classificationStatus: {
//             type: String,
//             enum: ["classified", "needs_review"],
//             default: "classified"
//         },

//         // AI risk analysis
//         riskAnalysis: {
//             type: riskAnalysisSchema,
//             default: () => ({
//                 status: "not_assessed",
//                 findings: []
//             })
//         }
//     },
//     {
//         timestamps: true
//     }
// );

// module.exports = mongoose.model("Document", documentSchema);



const mongoose = require("mongoose");

// ---------------- RISK ANALYSIS ----------------

const riskFindingSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        severity: {
            type: String,
            enum: ["low", "medium", "high"],
            required: true
        },
        explanation: {
            type: String,
            required: true
        },
        clause: {
            type: String,
            default: ""
        },
        recommendation: {
            type: String,
            default: ""
        }
    },
    { _id: false }
);

const riskAnalysisSchema = new mongoose.Schema(
    {
        score: {
            type: Number,
            min: 0,
            max: 100
        },
        level: {
            type: String,
            enum: ["low", "medium", "high", "not_assessed"]
        },
        findings: {
            type: [riskFindingSchema],
            default: []
        },
        analyzedAt: Date,
        status: {
            type: String,
            enum: ["completed", "failed", "not_assessed"],
            default: "not_assessed"
        }
    },
    { _id: false }
);


// ---------------- DATE EXTRACTION ----------------

const importantDateSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        type: {
            type: String,
            enum: [
                "payment_deadline",
                "renewal",
                "expiry",
                "notice_deadline",
                "compliance",
                "other"
            ],
            required: true
        },

        description: {
            type: String,
            default: ""
        },

        // Actual date, only when it can be reliably determined
        date: {
            type: Date,
            default: null
        },

        // Original date wording from the document
        dateText: {
            type: String,
            default: ""
        },

        // Example: 5th of every month
        isRecurring: {
            type: Boolean,
            default: false
        },

        recurrence: {
            type: String,
            default: ""
        },

        // Example: 5
        dayOfMonth: {
            type: Number,
            min: 1,
            max: 31
        },

        // Example: 30 days before agreement expiry
        relativeTo: {
            type: String,
            default: ""
        },

        relativeDays: {
            type: Number
        },

        // Original clause supporting the detected date
        sourceClause: {
            type: String,
            default: ""
        },

        confidence: {
            type: Number,
            min: 0,
            max: 1
        }
    },
    { _id: false }
);

const dateExtractionSchema = new mongoose.Schema(
    {
        status: {
            type: String,
            enum: [
                "completed",
                "not_found",
                "failed",
                "not_assessed"
            ],
            default: "not_assessed"
        },

        dates: {
            type: [importantDateSchema],
            default: []
        },

        analyzedAt: {
            type: Date
        },

        reason: {
            type: String,
            default: ""
        }
    },
    { _id: false }
);


// ---------------- DOCUMENT ----------------

const documentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        originalName: {
            type: String,
            required: true
        },

        filePath: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: Number,

        extractedText: {
            type: String,
            default: ""
        },

        documentType: {
            type: String,
            default: ""
        },

        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        classificationConfidence: Number,

        classificationStatus: {
            type: String,
            enum: ["classified", "needs_review"],
            default: "classified"
        },

        // AI risk analysis
        riskAnalysis: {
            type: riskAnalysisSchema,
            default: () => ({
                status: "not_assessed",
                findings: []
            })
        },

        // AI date extraction
        dateExtraction: {
            type: dateExtractionSchema,
            default: () => ({
                status: "not_assessed",
                dates: []
            })
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Document", documentSchema);
