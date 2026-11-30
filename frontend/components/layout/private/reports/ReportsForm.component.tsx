
"use client";

import getReportActions, {
    ReportState,
} from "@/app/dashboard/reports/actions";

import DatePickerInput from "@/components/layout/public/DatePickerInput.component";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { ReplaceAll, RotateCcw, Search } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";

type ReportsFormProps = {
    categoryList: {
        id: string;
        name: string;
        icon: string;
    }[];
    fromDate: string;
    toDate: string;
    category: string;
    type: string;
};

const initialState: ReportState = {
    success: false,
    message: "",
    formData: {
        from_date: "",
        to_date: "",
        category: "all",
        type: "ALL",
    },
    errors: {},
};

export default function ReportsFormComponent({
    categoryList,
    fromDate,
    toDate,
    category,
    type,
}: ReportsFormProps) {
    const [state, action, pending] = useActionState(
        getReportActions,
        initialState
    );

    const [selectedCat, setSelectedCat] = useState(
        category || "all"
    );

    const [selectedType, setSelectedType] = useState(
        type || "ALL"
    );

    const [resetKey, setResetKey] = useState(0);

    const router = useRouter();

    const resetFilter = () => {
        setSelectedCat("all");
        setSelectedType("ALL");

        // Reset both DatePickerInput components
        setResetKey((prev) => prev + 1);

        router.replace("/dashboard/reports");
    };

    return (
        <form action={action}>
            <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">

                {/* From Date */}
                <div>
                    <DatePickerInput
                        key={`from-${resetKey}`}
                        label="From Date"
                        id="from_date"
                        name="from_date"
                        defaultDate={
                            resetKey === 0
                                ? fromDate
                                : undefined
                        }
                        allowEmpty
                    />

                    {state.errors?.from_date && (
                        <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                            {state.errors.from_date[0]}
                        </p>
                    )}
                </div>

                {/* To Date */}
                <div>
                    <DatePickerInput
                        key={`to-${resetKey}`}
                        label="To Date"
                        id="to_date"
                        name="to_date"
                        defaultDate={
                            resetKey === 0
                                ? toDate
                                : undefined
                        }
                        allowEmpty
                    />

                    {state.errors?.to_date && (
                        <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                            {state.errors.to_date[0]}
                        </p>
                    )}
                </div>

                {/* Category */}
                <Field>
                    <FieldLabel className="text-t2m-text-secondary">
                        Category
                    </FieldLabel>

                    <input
                        type="hidden"
                        name="category"
                        value={selectedCat}
                    />

                    <Select
                        value={selectedCat}
                        onValueChange={setSelectedCat}
                    >
                        <SelectTrigger className="!h-11 w-full border-border bg-background text-foreground">
                            <SelectValue placeholder="Select a category" />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="all">
                                <div className="flex items-center gap-2">
                                    <ReplaceAll size={18} />
                                    <span>All Categories</span>
                                </div>
                            </SelectItem>

                            {categoryList.map((cat) => (
                                <SelectItem
                                    key={cat.id}
                                    value={cat.id}
                                >
                                    <div className="flex items-center gap-2">
                                        <Image
                                            src={`http://localhost:5000/api/v1/uploads/catIcons/${cat.icon}`}
                                            alt={cat.name}
                                            width={24}
                                            height={24}
                                            unoptimized
                                            className="h-5 w-5 object-contain"
                                        />

                                        <span className="capitalize">
                                            {cat.name}
                                        </span>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {state.errors?.category && (
                        <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                            {state.errors.category[0]}
                        </p>
                    )}
                </Field>

                {/* Transaction Type */}
                <Field>
                    <FieldLabel className="text-t2m-text-secondary">
                        Type
                    </FieldLabel>

                    <input
                        type="hidden"
                        name="type"
                        value={selectedType}
                    />

                    <Select
                        value={selectedType}
                        onValueChange={setSelectedType}
                    >
                        <SelectTrigger className="!h-11 w-full border-border bg-background text-foreground">
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>

                        <SelectContent>
                            <SelectItem value="ALL">
                                All Types
                            </SelectItem>

                            <SelectItem value="INCOME">
                                Income
                            </SelectItem>

                            <SelectItem value="EXPENSE">
                                Expense
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    {state.errors?.type && (
                        <p className="mt-1 text-xs text-red-500 dark:text-red-400">
                            {state.errors.type[0]}
                        </p>
                    )}
                </Field>

                {/* Action Buttons */}
                <div className="flex items-end gap-2">
                    <Button
                        type="submit"
                        disabled={pending}
                        className="h-11 flex-1 cursor-pointer bg-t2m-primary text-white hover:bg-t2m-secondary disabled:opacity-50 dark:text-slate-900"
                    >
                        <Search size={16} />
                        {pending ? "Generating..." : "Generate"}
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        onClick={resetFilter}
                        disabled={pending}
                        className="h-11 flex-1 cursor-pointer border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                    >
                        <RotateCcw size={16} />
                        Reset
                    </Button>
                </div>
            </FieldGroup>

            {/* General Form Error */}
            {!state.success && state.message && (
                <p
                    role="alert"
                    className="mt-4 text-sm text-red-500 dark:text-red-400"
                >
                    {state.message}
                </p>
            )}
        </form>
    );
}
