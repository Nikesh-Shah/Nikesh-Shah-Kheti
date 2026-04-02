import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "sonner";

/**
 * @param {Object} props
 * @param {Array} props.data 
 * @param {Array} props.columns 
 * @param {string} props.filename
 * @param {string} props.variant 
 * @param {string} props.size 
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
      const headers = columns.map(col => col.label).join(',');
      
      const rows = data.map(item => {
        return columns.map(col => {
          let value = item[col.key];
          
          if (col.key.includes('.')) {
            const keys = col.key.split('.');
            value = keys.reduce((obj, key) => obj?.[key], item);
          }
          
          if (value === null || value === undefined) {
            value = '';
          } else if (typeof value === 'object') {
            value = JSON.stringify(value);
          } else {
            value = String(value);
          }
          
          if (value.includes(',') || value.includes('"') || value.includes('\n')) {
            value = `"${value.replace(/"/g, '""')}"`;
          }
          
          return value;
        }).join(',');
      });
      
      const csv = [headers, ...rows].join('\n');
      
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
