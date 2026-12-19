const Category = require("../models/Category");

const normalizeCategory = (name) => {
    return name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
};

const getOrCreateCategory = async (
    categoryName,
    description,
    userId
) => {

    const normalizedName = normalizeCategory(categoryName);

    let category = await Category.findOne({
        userId,
        normalizedName
    });

    if (category) {
        return category;
    }

    try {

        category = await Category.create({
            name: categoryName.trim(),
            normalizedName,
            description,
            userId
        });

        return category;

    } catch (error) {

        // Handles two simultaneous uploads
        if (error.code === 11000) {

            return await Category.findOne({
                userId,
                normalizedName
            });

        }

        throw error;
    }

};

module.exports = getOrCreateCategory;