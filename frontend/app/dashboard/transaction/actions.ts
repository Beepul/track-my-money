"use server"
import { AddTransactionSchema } from "@/lib/zod.definitions";
import { AddTransactionApi, DeleteTransactionApi, UpdateTransactionApi } from "./api";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { Category } from "../category/actions";

export type Transaction = {
    id: string;
    userId: string;
    title: string;
    amount: number;
    type: "INCOME" | "EXPENSE";
    categoryId: string;
    date: string;
    note: string | null;
    image: string | null;
    category?: Category;
};

export type AddTransactionFormState = {
    success?: boolean;
    message?: string;
    data?: {
        title?: string;
        amount?: number;
        note?: string; 
        type?: "INCOME" | "EXPENSE";
        categoryId?: string;
        date?: string;
        image?: Blob 
    },
    errors?: {
        title?: string[];
        amount?: string[];
        note?: string[];
        type?: string[];
        categoryId?: string[];
        date?: string[];
        image?: string[];
    } 
}
export async function addTransaction (prevState: AddTransactionFormState, formData: FormData): Promise<AddTransactionFormState> {

    const image = formData.get("image") as Blob | null;

    const rawData = {
        title: String(formData.get("title") ?? ""),
        amount: Number(formData.get("amount") ?? 0),
        note: String(formData.get("note") ?? ""),
        type: formData.get("type") as "INCOME" | "EXPENSE",
        categoryId: String(formData.get("categoryId") ?? ""),
        date: String(formData.get("date") ?? ""),
        image: image && image.size > 0 ? image : undefined,
    }

    console.log("Raw", rawData)
    const validateFields = AddTransactionSchema.safeParse(rawData)

    console.log("After validation", validateFields)
    

    if(!validateFields.success){
        return {
            errors: validateFields.error.flatten().fieldErrors,
            success: false,
            data: rawData,
            message: "Please fix the errors in the form.",
        }
    }

    console.log(validateFields.data)

    const transactionRes = await AddTransactionApi(validateFields.data)

    if( !transactionRes.success){
      return {
        errors: {},
        success: false,
        // data: {},
        message: transactionRes.message
      }
    }

    revalidatePath("/dashboard/transaction")

    return {
        success: true,
        message: "Transaction created successfully.",
        errors: {},
        // data: {}
    };  

}

type FilterState = {
  success?: boolean;
  message?: string;
};

export async function applyFilterActions(
    prevState: FilterState,
    formData: FormData
): Promise<FilterState> {
    const filters = {
        type: String(formData.get("type") || "all"),
        categoryId: String(formData.get("category") || "all"),
        fdate: String(formData.get("fdate") || ""),
        tdate: String(formData.get("tdate") || ""),
    };

    // Validate date format and actual calendar dates
    const isValidDate = (date: string) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return false;
        }

        const parsed = new Date(`${date}T00:00:00.000Z`);

        return (
            !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === date
        );
    };

    if (filters.fdate && !isValidDate(filters.fdate)) {
        return {
            success: false,
            message: "Please select a valid From Date.",
        };
    }

    if (filters.tdate && !isValidDate(filters.tdate)) {
        return {
            success: false,
            message: "Please select a valid To Date.",
        };
    }

    // Today's date in Australia/Brisbane
    const todayParts = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Brisbane",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const getPart = (type: string) =>
        todayParts.find((part) => part.type === type)?.value || "";

    const today = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;

    // Prevent future dates
    if (
        (filters.fdate && filters.fdate > today) ||
        (filters.tdate && filters.tdate > today)
    ) {
        return {
            success: false,
            message: "Filter dates cannot be in the future.",
        };
    }

    // Validate date range
    if (
        filters.fdate &&
        filters.tdate &&
        filters.fdate > filters.tdate
    ) {
        return {
            success: false,
            message: "From Date cannot be later than To Date.",
        };
    }

    // Save valid filters
    const cookieStore = await cookies();

    cookieStore.set(
        "T2M_TRANSACTION_FILTERS",
        JSON.stringify(filters),
        {
            httpOnly: true,
            path: "/",
            maxAge: 60 * 60,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
        }
    );

    redirect("/dashboard/transaction?page=1&limit=5");
}

export async function resetFilterActions() {
    const cookieStore = await cookies();
    const filters = cookieStore.get('T2M_TRANSACTION_FILTERS')?.value
    if(filters){
        cookieStore.delete('T2M_TRANSACTION_FILTERS')
    }
    revalidatePath("/dashboard/transaction")
    redirect("/dashboard/transaction?page=1&limit=5");
}

export async function deleteTransactionAction(id:string) {
    const data = await DeleteTransactionApi(id)
    if(!data.success) return data  
    revalidatePath("/dashboard/transaction")
    return data
}

export async function updateTransaction(
    id: string,
    prevState: AddTransactionFormState,
    formData: FormData
): Promise<AddTransactionFormState> {
    const image = formData.get("image") as Blob | null;

    const rawData = {
        title: String(formData.get("title") ?? ""),
        amount: Number(formData.get("amount") ?? 0),
        note: String(formData.get("note") ?? ""),
        type: formData.get("type") as "INCOME" | "EXPENSE",
        categoryId: String(formData.get("categoryId") ?? ""),
        date: String(formData.get("date") ?? ""),
        image: image && image.size > 0 ? image : undefined,
    };

    const validateFields = AddTransactionSchema.safeParse(rawData);

    if (!validateFields.success) {
        return {
            errors: validateFields.error.flatten().fieldErrors,
            success: false,
            data: rawData,
            message: "Please fix the errors in the form.",
        };
    }

    const transactionRes = await UpdateTransactionApi(
        validateFields.data,
        id
    );

    if (!transactionRes.success) {
        return {
            errors: {},
            success: false,
            data: rawData,
            message: transactionRes.message,
        };
    }

    revalidatePath("/dashboard/transaction");
    revalidatePath(`/dashboard/transaction/${id}`);

    return {
        success: true,
        message: "Transaction updated successfully.",
        errors: {},
    };
}
