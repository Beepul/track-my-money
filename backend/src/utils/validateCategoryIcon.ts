
import path from "path";
import fs from "fs";

export const validateCategoryIcon = async (
    icon: unknown
): Promise<string> => {
    if (typeof icon !== "string") {
        throw {
            message: "Please select a category icon.",
            status: 400,
        };
    }

    const filename = icon.trim();

    if (
        !filename ||
        !/^[a-zA-Z0-9_-]+\.svg$/i.test(filename)
    ) {
        throw {
            message: "Invalid category icon.",
            status: 400,
        };
    }

    const iconPath = path.resolve(
        process.cwd(),
        "uploads",
        "catIcons",
        filename
    );

    try {
        await fs.promises.access(iconPath, fs.constants.R_OK);
    } catch {
        throw {
            message: "Selected category icon does not exist.",
            status: 400,
        };
    }

    return filename;
};
