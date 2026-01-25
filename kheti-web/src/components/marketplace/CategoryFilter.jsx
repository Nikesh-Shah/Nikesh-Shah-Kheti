const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
  return (
    <section className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-16 z-30 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex gap-3 overflow-x-auto py-4 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                selectedCategory === cat.id
                  ? "bg-primary text-primary-foreground shadow-kheti-md scale-105"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:shadow-sm"
              }`}
            >
              <span className="text-lg">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryFilter;