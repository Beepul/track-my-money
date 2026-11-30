
import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";

export const errorHandler = (
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    console.log("Error Console:: ", err);

    let statusCode = err.status || 500;
    let message = err.message || "Internal Server Error";

    // Prisma unique constraint error
    if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
    ) {
        statusCode = 409;
        message = "A record with this value already exists.";
    }

    res.status(statusCode).json({
        result: err.data || null,
        message,
        meta: null,
        stack: process.env.NODE_ENV === "development"
            ? err.stack
            : null,
    });
};
