import * as LucideIcons from 'lucide-react';

const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
  const isImageUrl = (icon) => {
    return typeof icon === 'string' && (icon.startsWith('http://') || icon.startsWith('https://'));
  };

  const isLucideIcon = (icon) => {
    return typeof icon === 'string' && LucideIcons[icon];
  };

  const renderIcon = (icon) => {
    if (isImageUrl(icon)) {
      return (
        <div className="w-5 h-5 rounded-full overflow-hidden bg-muted flex-shrink-0">
          <img 
            src={icon} 
            alt="category" 
            className="w-full h-full object-cover"
          />
        </div>
      );
    } else if (isLucideIcon(icon)) {
      const IconComponent = LucideIcons[icon];
      return <IconComponent className="h-5 w-5" />;
    } else {
      return <span className="text-lg">{icon}</span>;
    }
  };

  return (
    <section className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-16 z-30 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex gap-3 overflow-x-auto py-4 pl-1 scrollbar-hide">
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
              {renderIcon(cat.icon)}
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryFilter;