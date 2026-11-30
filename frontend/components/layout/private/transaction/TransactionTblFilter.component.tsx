
"use client";

import { useActionState, useState, useTransition } from "react";
import {
    applyFilterActions,
    resetFilterActions,
} from "@/app/dashboard/transaction/actions";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import DatePickerInput from "@/components/layout/public/DatePickerInput.component";
import { Filter, RotateCcw } from "lucide-react";

type TransactionFilterProps = {
    categoryList: {
        id: string;
        name: string;
        icon: string;
    }[];
    filters?: {
        type: "all" | "INCOME" | "EXPENSE";
        categoryId: string;
        fdate: string;
        tdate: string;
    };
};

const initialState = {
    success: false,
    message: "",
};

export default function TransactionTblFilter({
    categoryList,
    filters,
}: TransactionFilterProps) {
    const [state, action, isPending] = useActionState(
        applyFilterActions,
        initialState
    );

    const [transition, startTransition] = useTransition();

    const [type, setType] = useState<
        "all" | "INCOME" | "EXPENSE"
    >(filters?.type || "all");

    const [categoryId, setCategoryId] = useState(
        filters?.categoryId || "all"
    );

    // Used to reset both DatePickerInput components
    const [resetKey, setResetKey] = useState(0);

    const handleReset = () => {
        setType("all");
        setCategoryId("all");
        setResetKey((prev) => prev + 1);

        startTransition(async () => {
            await resetFilterActions();
        });
    };

    return (
        <form action={action}>
            <div className="mb-5 rounded-lg border border-border bg-muted/30 p-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">

                    {/* Transaction Type */}
                    <div>
                        <Label className="mb-2 inline-block text-sm text-t2m-text-secondary">
                            Type
                        </Label>

                        <Select
                            value={type}
                            onValueChange={(value) =>
                                setType(
                                    value as "all" | "INCOME" | "EXPENSE"
                                )
                            }
                        >
                            <SelectTrigger className="w-full border-border bg-background py-[22px]">
                                <SelectValue placeholder="All Types" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">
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

                        <input
                            type="hidden"
                            name="type"
                            value={type}
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <Label className="mb-2 inline-block text-sm text-t2m-text-secondary">
                            Category
                        </Label>

                        <Select
                            value={categoryId}
                            onValueChange={setCategoryId}
                        >
                            <SelectTrigger className="w-full border-border bg-background py-[22px]">
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="all">
                                    All Categories
                                </SelectItem>

                                {categoryList.map((cat) => (
                                    <SelectItem
                                        key={cat.id}
                                        value={cat.id}
                                        className="capitalize"
                                    >
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <input
                            type="hidden"
                            name="category"
                            value={categoryId}
                        />
                    </div>

                    {/* From Date */}
                    <DatePickerInput
                        key={`from-${resetKey}`}
                        label="From Date"
                        id="fdate"
                        name="fdate"
                        defaultDate={
                            resetKey === 0
                                ? filters?.fdate
                                : undefined
                        }
                        allowEmpty
                    />

                    {/* To Date */}
                    <DatePickerInput
                        key={`to-${resetKey}`}
                        label="To Date"
                        id="tdate"
                        name="tdate"
                        defaultDate={
                            resetKey === 0
                                ? filters?.tdate
                                : undefined
                        }
                        allowEmpty
                    />

                    {/* Actions */}
                    <div className="flex items-end gap-2">
                        <Button
                            type="submit"
                            disabled={isPending || transition}
                            className="h-11 flex-1 cursor-pointer bg-t2m-primary text-white hover:bg-t2m-secondary disabled:opacity-50 dark:text-slate-900"
                        >
                            <Filter size={15} />
                            {isPending
                                ? "Applying..."
                                : "Apply"}
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending || transition}
                            onClick={handleReset}
                            className="h-11 flex-1 cursor-pointer border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
                        >
                            <RotateCcw size={15} />
                            {transition
                                ? "Clearing..."
                                : "Reset"}
                        </Button>
                    </div>
                </div>

                {!state.success && state.message && (
                    <p
                        role="alert"
                        className="mt-3 text-sm text-red-500 dark:text-red-400"
                    >
                        {state.message}
                    </p>
                )}
            </div>
        </form>
    );
}
