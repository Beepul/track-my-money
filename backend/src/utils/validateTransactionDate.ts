
export const validateTransactionDate = (date: unknown): string => {
    if (typeof date !== "string") {
        throw {
            message: "Please provide a valid transaction date.",
            status: 400,
        };
    }

    const transactionDate = date.trim();

    // Expected format: YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) {
        throw {
            message: "Date must be in YYYY-MM-DD format.",
            status: 400,
        };
    }

    // Check that the date actually exists
    const parsedDate = new Date(`${transactionDate}T00:00:00Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== transactionDate
    ) {
        throw {
            message: "Please provide a valid transaction date.",
            status: 400,
        };
    }

    // Get today's date in Brisbane timezone
    const parts = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Brisbane",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const getPart = (type: string) =>
        parts.find((part) => part.type === type)?.value || "";

    const today = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

    if (transactionDate > today) {
        throw {
            message: "Transaction date cannot be in the future.",
            status: 400,
        };
    }

    return transactionDate;
};
