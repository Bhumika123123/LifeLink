import { fileUrl } from "../../api/axios";

const SIZES = { sm: "h-9 w-9 text-sm", md: "h-11 w-11 text-base", lg: "h-24 w-24 text-3xl", xl: "h-32 w-32 text-4xl" };

/** Profile photo, or the first letter of the name (like the original patient avatar). */
export default function Avatar({ name = "", src, size = "md", className = "" }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return src ? (
    <img src={fileUrl(src)} alt={name} className={`${SIZES[size]} shrink-0 rounded-full object-cover ring-2 ring-white ${className}`} />
  ) : (
    <span className={`${SIZES[size]} grid shrink-0 place-items-center rounded-full bg-brand-gradient font-display font-bold text-white ring-2 ring-white ${className}`}>
      {initial}
    </span>
  );
}
