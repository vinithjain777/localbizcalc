import { brand } from "@/lib/config";
export function Mark() {
  return (
    <span className="brand">
      {brand.logo ? (
        <img className="mark" src={brand.logo} alt="" />
      ) : (
        <svg
          className="mark"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <rect width="40" height="40" rx="10" fill="var(--blue)" />
          <path d="m7 14 13-7 13 7-13 7-13-7Z" fill="white" />
          <path d="m7 20 5-2.7 8 4.3 8-4.3 5 2.7-13 7-13-7Z" fill="#BFD9FF" />
          <path d="m7 26 5-2.7 8 4.3 8-4.3 5 2.7-13 7-13-7Z" fill="white" />
        </svg>
      )}
      {brand.name}
    </span>
  );
}
