import { brand } from "@/lib/config";
export function Mark() {
  return (
    <span className="brand">
      {brand.logo ? (
        <span className="brand-logo-frame">
          <img className="brand-logo" src={brand.logo} alt={brand.name} width={2172} height={724} />
        </span>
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
      {!brand.logo && brand.name}
    </span>
  );
}
