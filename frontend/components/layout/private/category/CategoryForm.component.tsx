
"use client";

import {
    createCategory,
    updateCategoryAction,
} from "@/app/dashboard/category/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatIconName } from "@/lib/utils";
import { Search, Tags, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

const initialState = {
    success: false,
    message: "",
    data: {
        name: "",
        icon: "",
    },
    errors: {},
};

type CategoryFormProps = {
    categoryIcons: string[];
    mode?: "create" | "edit";
    catDetails?: {
        name: string;
        icon: string;
        id: string;
    };
};

export default function CategoryForm({
    categoryIcons,
    mode,
    catDetails,
}: CategoryFormProps) {
    const selectedAction =
        mode === "edit" && catDetails?.id
            ? updateCategoryAction.bind(null, catDetails.id)
            : createCategory;

    const [state, action, pending] = useActionState(
        selectedAction,
        initialState
    );

    const [iconSearch, setIconSearch] = useState("");

    const [selectedIcon, setSelectedIcon] = useState(
        catDetails?.icon ?? ""
    );

    const router = useRouter();

    const filteredIcons = categoryIcons.filter((icon) =>
        formatIconName(icon)
            .toLowerCase()
            .includes(iconSearch.trim().toLowerCase())
    );

    // Success toast only
    useEffect(() => {
        if (!state.success || !state.message) return;

        toast.success(state.message);
        router.push("/dashboard/category");
    }, [state, router]);

    return (
        <form action={action}>
            <FieldGroup className="w-full mb-6">

                {/* Category Name */}
                <Field>
                    <FieldLabel
                        htmlFor="name"
                        className="!text-[16px] !text-t2m-text-secondary font-normal"
                    >
                        Name
                    </FieldLabel>

                    <Input
                        name="name"
                        id="name"
                        placeholder="Enter category name"
                        required    
                        className="py-6 bg-background border-border text-foreground placeholder:text-muted-foreground"
                        defaultValue={
                            state.data?.name ||
                            catDetails?.name ||
                            ""
                        }
                    />

                    {state.errors?.name && (
                        <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                            {state.errors.name[0]}
                        </p>
                    )}
                </Field>

                {/* Icon Search */}
                <div className="relative mt-2">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />

                    <Input
                        type="text"
                        placeholder="Search icons..."
                        value={iconSearch}
                        onChange={(e) => setIconSearch(e.target.value)}
                        className="h-11 border-border bg-background pl-10 pr-10 text-foreground"
                    />

                    {iconSearch && (
                        <button
                            type="button"
                            onClick={() => setIconSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                {/* Category Icon */}
                <Field>
                    <FieldLabel
                        htmlFor="icon"
                        className="!text-[16px] !text-t2m-text-secondary font-normal"
                    >
                        Icon
                    </FieldLabel>
                     <p className="text-xs text-muted-foreground">
                            {filteredIcons.length} of {categoryIcons.length} icons
                        </p>

                    <input
                        type="hidden"
                        name="icon"
                        id="icon"
                        value={selectedIcon}
                    />

                    {/* Scrollable Icon Picker */}
                    <div className="mt-2 max-h-[350px] overflow-y-auto rounded-lg border border-border bg-muted/20 p-3">
                        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
                            {filteredIcons.map((icon) => {
                                const isSelected = selectedIcon === icon;

                                return (
                                    <button
                                        type="button"
                                        key={icon}
                                        onClick={() => setSelectedIcon(icon)}
                                        aria-pressed={isSelected}
                                        className={`
                                            flex flex-col items-center justify-center gap-1
                                            rounded-md border p-3 cursor-pointer
                                            transition-colors duration-200
                                            ${
                                                isSelected
                                                    ? "border-t2m-primary bg-t2m-bg-primary ring-1 ring-t2m-primary"
                                                    : "border-border bg-background hover:bg-accent hover:border-t2m-primary/50"
                                            }
                                        `}
                                    >
                                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-white">
                                            <Image
                                                src={`${process.env.NEXT_PUBLIC_API_BASE_URL}/uploads/catIcons/${icon}`}
                                                alt={formatIconName(icon)}
                                                width={24}
                                                height={24}
                                                unoptimized
                                                className="h-6 w-6 object-contain"
                                            />
                                        </div>

                                        <span
                                            className={`text-center text-[11px] break-words ${
                                                isSelected
                                                    ? "font-medium text-t2m-primary"
                                                    : "text-muted-foreground"
                                            }`}
                                        >
                                            {formatIconName(icon)}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {state.errors?.icon && (
                        <p className="text-sm text-red-500 dark:text-red-400">
                            {state.errors.icon[0]}
                        </p>
                    )}
                </Field>
            </FieldGroup>

            {/* General Form Errors */}
            {!state.success && state.message && (
                <p
                    className="mb-4 text-sm text-red-500 dark:text-red-400"
                    role="alert"
                >
                    {state.message}
                </p>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-5 pt-6">
                <Button
                    type="button"
                    variant="outline"
                    className="
                        flex-1 py-5 px-6 cursor-pointer
                        bg-background border-border text-foreground
                        hover:bg-accent hover:text-accent-foreground
                    "
                    onClick={() => router.push("/dashboard/category")}
                >
                    Back
                </Button>

                <Button
                    type="submit"
                    disabled={pending}
                    className="
                        flex-1 py-5 px-6 cursor-pointer
                        bg-t2m-primary text-white
                        dark:text-slate-900
                        hover:bg-t2m-secondary
                        disabled:opacity-50
                    "
                >
                    <Tags size={16} />

                    {pending
                        ? "Saving..."
                        : mode === "create"
                        ? "Create Category"
                        : "Save Category"}
                </Button>
            </div>
        </form>
    );
}
