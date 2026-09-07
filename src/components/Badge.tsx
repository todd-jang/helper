interface BadgeProps {
  type: "verified" | "premium" | "senior" | "popular" | "new";
  size?: "sm" | "md";
}

const badgeConfig = {
  verified: { label: "인증", bg: "bg-green-100", text: "text-green-700", icon: "✓" },
  premium: { label: "유료", bg: "bg-purple-100", text: "text-purple-700", icon: "★" },
  senior: { label: "어르신", bg: "bg-orange-100", text: "text-orange-700", icon: "♡" },
  popular: { label: "인기", bg: "bg-red-100", text: "text-red-700", icon: "♥" },
  new: { label: "신규", bg: "bg-blue-100", text: "text-blue-700", icon: "N" },
};

export function Badge({ type, size = "sm" }: BadgeProps) {
  const config = badgeConfig[type];
  const sizeClasses = size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${config.bg} ${config.text} ${sizeClasses}`}
    >
      <span>{config.icon}</span>
      {config.label}
    </span>
  );
}
