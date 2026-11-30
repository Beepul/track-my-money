import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatIconName (icon: string) {
    return icon
        .replace(/\.svg$/i, "")
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

export function getProfileImageUrl(
    image?: string | null
): string | null {
    if (!image) return null;

    // Google profile images
    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${process.env.NEXT_PUBLIC_API_BASE_URL}/uploads/profile/${encodeURIComponent(image)}`;
}