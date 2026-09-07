"use client";

interface FilterChipsProps {
  categories: string[];
  selected?: string;
  onSelect?: (category: string) => void;
}

export function FilterChips({ categories, selected, onSelect }: FilterChipsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto hide-scrollbar py-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelect?.(category)}
          className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            selected === category
              ? "bg-blue-500 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
