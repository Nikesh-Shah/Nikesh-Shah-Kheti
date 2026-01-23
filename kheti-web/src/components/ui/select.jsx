import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const Select = React.forwardRef(({ 
  className, 
  children, 
  icon: Icon,
  ...props 
}, ref) => {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10 pointer-events-none" />
      )}
      <select
        className={cn(
          "flex h-11 w-full rounded-lg border border-input bg-background shadow-sm transition-all duration-200",
          "text-sm ring-offset-background",
          "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "hover:border-primary/50 hover:shadow-md",
          "appearance-none cursor-pointer",
          Icon ? "pl-10 pr-10" : "px-4 pr-10",
          "py-2",
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none transition-transform duration-200" />
      <style jsx>{`
        select:focus + svg {
          transform: translateY(-50%) rotate(180deg);
        }
        
        /* Custom scrollbar for dropdown */
        select option {
          padding: 8px 12px;
        }
        
        /* Smooth scroll */
        select {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  )
})

Select.displayName = "Select"

export { Select }
