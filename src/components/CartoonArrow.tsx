export function CartoonArrow({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            {/* Simple smooth arc pointing down-right */}
            <path d="M20,20 Q60,20 75,70" />
            {/* Arrowhead */}
            <path d="M75,70 L60,60" />
            <path d="M75,70 L85,55" />
        </svg>
    );
}
