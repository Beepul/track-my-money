import { NextFunction, Request, Response } from "express";
import catchAsync from "../utils/catchAsync";
import prisma from "../config/prisma.client";

import { validateTransactionDate } from "../utils/validateTransactionDate";

const addTransaction = catchAsync(async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { title, amount, note, type, categoryId, date } = req.body;

    const currentUser = req.userInfo;
    const image = req.file?.filename || null;

    // Validate transaction date
    const validDate = validateTransactionDate(date);

    // Validate category ownership
    const category = await prisma.category.findUnique({
        where: {
            id_userId: {
                id: categoryId,
                userId: currentUser?.id!,
            },
        },
    });

    if (!category) {
        throw {
            message: "Please provide a valid category ID.",
            status: 400,
        };
    }

    // Create transaction
    const transaction = await prisma.transaction.create({
        data: {
            amount: parseFloat(amount),
            title: title.trim(),
            type,
            categoryId,
            note: note ? note.trim() : null,
            userId: currentUser?.id!,
            date: new Date(`${validDate}T00:00:00.000Z`),
            image,
        },
    });

    return res.status(201).json({
        result: transaction,
        meta: null,
        message: "Transaction created successfully",
    });
});


const getAllTransaction = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const { ty, c, fd, td, t, page=1, limit=2} = req.query

    const currentUser = req.userInfo

    const filters: any = {
        userId: currentUser?.id
    }

    if (ty) filters.type = ty;
    if (c) filters.category = {
        id: c
    };
    if (fd && td) {
        const fromDate = new Date(fd as string);
        const toDate = new Date(td as string);
        toDate.setHours(23, 59, 59, 999);

        filters.date = {
            gte: fromDate,
            lte: toDate,
        };
    } else if (fd) {
        const fromDate = new Date(fd as string);

        filters.date = {
            gte: fromDate,
        };
    } else if (td) {
        const toDate = new Date(td as string);
        toDate.setHours(23, 59, 59, 999);

        filters.date = {
            lte: toDate,
        };
    }

    if(t){
        filters.title = {
            contains: t as string,
            mode: 'insensitive'
        }
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    const transaction = await prisma.transaction.findMany({
        where: filters,
        orderBy: {
            date: "desc"
        },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        include: {
            category: {
                select: {id: true,name: true, icon: true}
            }
        }
    })
    
    const totalCount = await prisma.transaction.count({
        where: filters,
    });

    res.status(200).json({
        result: transaction,
        meta: {
            total: totalCount,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(totalCount / limitNum)
        },
        message: 'Your transaction list'
    })
})

const deleteTransaction = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const {id} = req.params
    const currentUser = req.userInfo

    const transaction = await prisma.transaction.findUnique({
        where: {
            id_userId: {
                id,
                userId: currentUser?.id!
            }
        }
    })

    if(!transaction) {
        throw {
            message: 'Transaction with id '+id+' doesnot exist',
            status: 400
        }
    }

    await prisma.transaction.delete({
        where: {
            id
        }
    })

    res.status(200).json({
        result: null,
        meta: null,
        message: 'Transaction deleted successfully'
    })
})

const getTransactionById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const {id} = req.params
    const currentUser = req.userInfo

    const transaction = await prisma.transaction.findUnique({
        where: {
            id_userId: {
                id,
                userId: currentUser?.id!
            }
        }, include : {
            category: true
        }
    })

    if(!transaction) {
        throw {
            message: `Transaction with id ${id} doesnot exist`,
            status: 400
        }
    }

    res.status(200).json({
        message: 'Transaction',
        result: transaction,
        meta: null
    })
})


const editTransaction = catchAsync(async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.params;
    const currentUser = req.userInfo;
    const image = req.file?.filename || null;

    // 1. Check whether transaction exists and belongs to user
    const transaction = await prisma.transaction.findUnique({
        where: {
            id_userId: {
                id,
                userId: currentUser?.id!,
            },
        },
    });

    if (!transaction) {
        throw {
            message: `Transaction with ID ${id} does not exist`,
            status: 404,
        };
    }

    const {
        title,
        amount,
        type,
        note,
        categoryId,
        date,
    } = req.body;

    // 2. Validate date (today or past only)
    const validDate = validateTransactionDate(date);

    // 3. Check category ownership
    const category = await prisma.category.findUnique({
        where: {
            id_userId: {
                id: categoryId.trim(),
                userId: currentUser?.id!,
            },
        },
    });

    if (!category) {
        throw {
            message: `Category with ID ${categoryId.trim()} does not exist`,
            status: 400,
        };
    }

    // 4. Update transaction
    const editedTransaction = await prisma.transaction.update({
        where: {
            id,
            userId: currentUser?.id!,
        },
        data: {
            title: title.trim(),
            amount: Number(amount),
            type,
            note: note !== undefined
                ? note.trim() || null
                : transaction.note,
            categoryId: categoryId.trim(),

            // Convert YYYY-MM-DD to Prisma DateTime
            date: new Date(`${validDate}T00:00:00.000Z`),

            // Preserve existing receipt if no new image uploaded
            image: image || transaction.image,
        },
    });

    return res.status(200).json({
        result: editedTransaction,
        meta: null,
        message: "Transaction updated successfully",
    });
});



export {
    addTransaction,
    getAllTransaction,
    deleteTransaction,
    editTransaction,
    getTransactionById
}