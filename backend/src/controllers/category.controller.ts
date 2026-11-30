import { NextFunction, Request, Response } from "express";
import catchAsync from "../utils/catchAsync";
import prisma from "../config/prisma.client";
import path from "path";
import { promises as fs } from 'fs';

import { validateCategoryIcon } from "../utils/validateCategoryIcon";

const addCategory = catchAsync(async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { name, icon } = req.body;
    const currentUser = req.userInfo;

    const normalizedName = name.toLowerCase().trim();

    // Check whether the category already exists
    const isExisting = await prisma.category.findUnique({
        where: {
            name_userId: {
                name: normalizedName,
                userId: currentUser?.id!,
            },
        },
    });

    if (isExisting) {
        throw {
            message: `You already have a category with name "${name.trim()}"`,
            status: 409,
        };
    }

    // Validate the selected category icon
    const validIcon = await validateCategoryIcon(icon);

    // Create the category
    const category = await prisma.category.create({
        data: {
            name: normalizedName,
            icon: validIcon,
            userId: currentUser?.id!,
        },
    });

    return res.status(201).json({
        message: "Category created successfully",
        result: category,
        meta: null,
    });
});


const getAllCategory = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const currentUser = req.userInfo

    const categories = await prisma.category.findMany({
        where: {
            userId: currentUser?.id!
        },
        orderBy: {
            createdAt: 'desc'
        }
    })

    res.status(200).json({
        result: categories,
        message: 'All categories fetched',
        meta: null
    })
})


const deleteCategory = catchAsync(async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const currentUser = req.userInfo;
    const { id } = req.params;

    const category = await prisma.category.findUnique({
        where: {
            id
        }
    });

    if (!category) {
        throw {
            message: "Category does not exist.",
            status: 404
        };
    }

    if (category.userId !== currentUser?.id) {
        throw {
            message: "You can only delete categories that you have created.",
            status: 403
        };
    }

    // Check whether the category is used by any transactions
    const transactionCount = await prisma.transaction.count({
        where: {
            categoryId: id,
            userId: currentUser.id
        }
    });

    if (transactionCount > 0) {
        throw {
            message: `Cannot delete this category because it is being used by ${transactionCount} transaction${transactionCount > 1 ? "s" : ""}. Please move or delete those transactions first.`,
            status: 409
        };
    }

    await prisma.category.delete({
        where: {
            id
        }
    });

    res.status(200).json({
        result: null,
        message: "Category deleted successfully",
        meta: null
    });
});



const editCategory = catchAsync(async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const currentUser = req.userInfo;
    const { id } = req.params;
    const { name, icon } = req.body;

    const normalizedName = name.toLowerCase().trim();

    // 1. Check whether category exists
    const category = await prisma.category.findUnique({
        where: {
            id,
        },
    });

    if (!category) {
        throw {
            message: "Category with provided ID does not exist",
            status: 404,
        };
    }

    // 2. Check category ownership
    if (category.userId !== currentUser?.id) {
        throw {
            message: "You can only edit categories that you have created",
            status: 403,
        };
    }

    // 3. Check duplicate category name
    const existingCategory = await prisma.category.findUnique({
        where: {
            name_userId: {
                name: normalizedName,
                userId: currentUser.id,
            },
        },
    });

    if (existingCategory && existingCategory.id !== id) {
        throw {
            message: `You already have a category with name "${name.trim()}"`,
            status: 409,
        };
    }

    // 4. Validate selected icon
    const validIcon = await validateCategoryIcon(icon);

    // 5. Update category
    const updatedCategory = await prisma.category.update({
        where: {
            id,
            userId: currentUser.id,
        },
        data: {
            name: normalizedName,
            icon: validIcon,
        },
    });

    // 6. Return updated category
    return res.status(200).json({
        message: "Category updated successfully",
        result: updatedCategory,
        meta: null,
    });
});


const getCategoryById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const {id} = req.params
    const currentUser = req.userInfo

    const category = await prisma.category.findUnique({
        where: {
            id_userId: {
                id,
                userId: currentUser?.id!
            }
        }, include: {
            transactions: true
        }
    })

    if(!category) {
        throw {
            message: `Category with id ${id} doesnot exist`,
            status: 400
        }
    }

    res.status(200).json({
        message: 'Category details',
        result: category,
        meta: null
    })
})


const getIconList = catchAsync(async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const iconsPath = path.join(
        __dirname,
        "..",
        "..",
        "uploads",
        "catIcons"
    );

    try {
        const files = await fs.readdir(iconsPath);

        const icons = files
            .filter((file) => file.toLowerCase().endsWith(".svg"))
            .sort();

        return res.status(200).json({
            result: icons,
            message: "All category icons available on server",
            meta: null,
        });
    } catch {
        throw {
            message: "Error fetching category icons",
            status: 500,
        };
    }
});





export {
    addCategory,
    getAllCategory,
    deleteCategory,
    editCategory,
    getCategoryById,
    getIconList
}