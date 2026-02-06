import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";

/**
 * Reusable export button component for exporting data to CSV
 * @param {Object} props
 * @param {Array} props.data - Array of objects to export
 * @param {Array} props.columns - Array of column definitions: [{key: string, label: string}]
 * @param {string} props.filename - Name of the exported file (without .csv extension)
 * @param {string} props.variant - Button variant (default: "outline")
 * @param {string} props.size - Button size (default: "sm")
 */
const ExportButton = ({ 
  data = [], 
  columns = [], 
  filename = "export", 
  variant = "outline",
  size = "sm" 
}) => {
  
  const handleExport = () => {
    if (!data || data.length === 0) {
      toast.error("No data to export", { duration: 1000, dismissible: true });
      return;
    }

    if (!columns || columns.length === 0) {
      toast.error("No columns defined for export", { duration: 1000, dismissible: true });
      return;
    }

    try {
      // Create CSV header
      const headers = columns.map(col => col.label).join(',');
      
      // Create CSV rows
      const rows = data.map(item => {
        return columns.map(col => {
          let value = item[col.key];
          
          // Handle nested objects (e.g., "user.name")
          if (col.key.includes('.')) {
            const keys = col.key.split('.');
            value = keys.reduce((obj, key) => obj?.[key], item);
          }
          
          // Format value
          if (value === null || value === undefined) {
            value = '';
          } else if (typeof value === 'object') {
            value = JSON.stringify(value);
          } else {
            value = String(value);
          }
          
          // Escape commas and quotes in CSV
          if (value.includes(',') || value.includes('"') || value.includes('\n')) {
            value = `"${value.replace(/"/g, '""')}"`;
          }
          
          return value;
        }).join(',');
      });
      
      // Combine header and rows
      const csv = [headers, ...rows].join('\n');
      
      // Create blob and download
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Data exported successfully", { duration: 1000, dismissible: true });
    } catch (error) {
      console.error('Export error:', error);
      toast.error("Failed to export data", { duration: 1000, dismissible: true });
    }
  };

  return (
    <Button 
      variant={variant} 
      size={size} 
      className="gap-2"
      onClick={handleExport}
    >
      <Download className="h-4 w-4" />
      Export
    </Button>
  );
};

export default ExportButton;
