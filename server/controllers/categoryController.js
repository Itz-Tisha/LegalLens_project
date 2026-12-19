
const mongoose = require("mongoose");

const Category = require("../models/Category");
const Document = require("../models/Document");

// Get all folders belonging to logged-in user
const getCategories = async (req, res) => {
    try {
        const userId = req.user.id;

        const categories = await Category.find({ userId }).lean();

        // Get document count for each category
        const categoriesWithCount = await Promise.all(
            categories.map(async (category) => {
                const documentCount = await Document.countDocuments({
                    categoryId: category._id,
                    userId
                });

                return {
                    ...category,
                    documentCount
                };
            })
        );

        res.status(200).json({
            success: true,
            categories: categoriesWithCount
        });

    } catch (error) {
        console.error("Get categories error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch categories"
        });
    }
};


// Get documents inside a particular folder
const getCategoryDocuments = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        // Check whether this folder belongs to the logged-in user
        const category = await Category.findOne({
            _id: id,
            userId
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Folder not found"
            });
        }

        // Fetch documents inside this folder
            const documents = await Document.find({
            categoryId: id,
            userId
        })
            .select(
    "title originalName documentType mimeType fileSize createdAt classificationStatus riskAnalysis dateExtraction"
)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            documents
        });

    } catch (error) {
        console.error("Get category documents error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch documents"
        });
    }
};


module.exports = {
    getCategories,
    getCategoryDocuments
};
