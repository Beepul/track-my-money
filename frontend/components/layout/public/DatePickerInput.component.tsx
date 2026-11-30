
"use client";

import { useState } from "react";
import { CalendarIcon, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

function formatDate(date: Date | undefined) {
    if (!date) return "";

    return date.toLocaleDateString("en-AU", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

function formatDateForInput(date: Date | undefined) {
    if (!date) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseDateOnly(dateString?: string) {
    if (!dateString) return undefined;

    const [year, month, day] = dateString
        .split("T")[0]
        .split("-")
        .map(Number);

    const parsed = new Date(year, month - 1, day);

    if (
        Number.isNaN(parsed.getTime()) ||
        parsed.getFullYear() !== year ||
        parsed.getMonth() !== month - 1 ||
        parsed.getDate() !== day
    ) {
        return undefined;
    }

    return parsed;
}

type DatePickerProps = {
    label: string;
    id: string;
    name: string;
    defaultDate?: string;
    allowEmpty?: boolean;
};

export default function DatePickerInput({
    label,
    id,
    name,
    defaultDate,
    allowEmpty = false,
}: DatePickerProps) {
    const [date, setDate] = useState<Date | undefined>(() =>
        parseDateOnly(defaultDate) ??
        (allowEmpty ? undefined : new Date())
    );

    const [month, setMonth] = useState<Date>(
        () => parseDateOnly(defaultDate) ?? new Date()
    );

    const [open, setOpen] = useState(false);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const handleSelect = (selectedDate: Date | undefined) => {
        if (!selectedDate) return;

        if (selectedDate > today) return;

        setDate(selectedDate);
        setMonth(selectedDate);
        setOpen(false);
    };

    const clearDate = () => {
        setDate(undefined);
        setOpen(false);
    };

    return (
        <div className="w-full space-y-2">
            <Label
                htmlFor={id}
                className="px-1 text-[16px] text-t2m-text-secondary font-normal"
            >
                {label}
            </Label>

            <div className="relative">
                <Input
                    id={id}
                    value={formatDate(date)}
                    placeholder="Select a date"
                    readOnly
                    onClick={() => setOpen(true)}
                    onKeyDown={(e) => {
                        if (
                            e.key === "Enter" ||
                            e.key === "ArrowDown"
                        ) {
                            e.preventDefault();
                            setOpen(true);
                        }
                    }}
                    className="h-11 cursor-pointer border-border bg-background pr-16 text-foreground"
                />

                <input
                    type="hidden"
                    name={name}
                    value={formatDateForInput(date)}
                />

                <div className="absolute inset-y-0 right-1 flex items-center gap-1">
                    {allowEmpty && date && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={clearDate}
                            aria-label={`Clear ${label}`}
                            className="h-7 w-7 cursor-pointer text-muted-foreground"
                        >
                            <X size={14} />
                        </Button>
                    )}

                    <Popover
                        open={open}
                        onOpenChange={setOpen}
                    >
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Choose ${label}`}
                                className="h-7 w-7 cursor-pointer"
                            >
                                <CalendarIcon size={16} />
                            </Button>
                        </PopoverTrigger>

                        <PopoverContent
                            className="w-auto overflow-hidden p-0"
                            align="end"
                            sideOffset={10}
                        >
                            <Calendar
                                mode="single"
                                selected={date}
                                month={month}
                                onMonthChange={setMonth}
                                onSelect={handleSelect}
                                disabled={{ after: today }}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>
        </div>
    );
}
