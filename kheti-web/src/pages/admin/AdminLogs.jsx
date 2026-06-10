import { useState, useMemo } from "react";
import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Search,
  Download,
  Trash2,
  Activity,
  Users,
  ShieldCheck,
  FileText,
  Filter,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { 
  useGetLogsQuery, 
  useGetLogStatsQuery, 
  useGetLogActionsQuery,
  useExportLogsMutation,
  useCleanupLogsMutation 
} from "@/store/api/logApi";

const getActionColor = (action) => {
  if (action.startsWith("CREATE")) return "default";
  if (action.startsWith("UPDATE")) return "secondary";
  if (action.startsWith("DELETE")) return "destructive";
  if (action === "LOGIN" || action === "LOGOUT") return "outline";
  return "secondary";
};

const getRoleBadge = (role) => {
  if (!role) return <span className="text-xs text-muted-foreground">System</span>;
  const variant = role === "FARMER" ? "default" : role === "BUYER" ? "secondary" : "destructive";
  return <Badge variant={variant} className="text-xs">{role}</Badge>;
};

export default function AdminLogs() {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // API calls
  const queryParams = useMemo(() => ({
    page: currentPage,
    limit,
    action: actionFilter !== 'all' ? actionFilter : undefined,
    entityType: entityFilter !== 'all' ? entityFilter : undefined,
    search: searchQuery || undefined,
  }), [currentPage, limit, actionFilter, entityFilter, searchQuery]);

  const { data: logsData, isLoading: logsLoading } = useGetLogsQuery(queryParams);

  const { data: statsData, isLoading: statsLoading } = useGetLogStatsQuery();
  const { data: actionsData } = useGetLogActionsQuery();
  const [exportLogs, { isLoading: isExporting }] = useExportLogsMutation();
  const [cleanupLogs, { isLoading: isCleaning }] = useCleanupLogsMutation();

  // Extract data from API responses
  const logs = useMemo(() => logsData?.data || [], [logsData]);
  const totalLogs = useMemo(() => logsData?.pagination?.total || 0, [logsData]);
  const totalPages = useMemo(() => logsData?.pagination?.totalPages || 1, [logsData]);
  const logActions = useMemo(() => actionsData?.data || [], [actionsData]);

  // Stats from API
  const stats = useMemo(() => {
    if (!statsData?.data) {
      return {
        totalLogs: 0,
        activeUsers: 0,
        authEvents: 0,
        entityChanges: 0,
        logsByAction: [],
        logsByEntity: [],
        topUsers: [],
      };
    }
    
    const data = statsData.data;
    
    // Calculate activeUsers from topUsers count
    const activeUsers = data.topUsers?.length || 0;
    
    // Calculate authEvents from logsByAction (LOGIN, LOGOUT, etc.)
    const authEvents = data.logsByAction
      ?.filter(item => 
        item.action.includes('LOGIN') || 
        item.action.includes('LOGOUT') || 
        item.action.includes('REGISTER')
      )
      .reduce((sum, item) => sum + item.count, 0) || 0;
    
    // Calculate entityChanges from logsByAction (CREATE, UPDATE, DELETE)
    const entityChanges = data.logsByAction
      ?.filter(item => 
        item.action.includes('CREATE') || 
        item.action.includes('UPDATE') || 
        item.action.includes('DELETE')
      )
      .reduce((sum, item) => sum + item.count, 0) || 0;
    
    return {
      ...data,
      activeUsers,
      authEvents,
      entityChanges,
    };
  }, [statsData]);

  // Prepare chart data
  const logsByActionData = useMemo(() => {
    const actionColors = {
      'USER_LOGIN': '#3b82f6',      // blue
      'USER_LOGOUT': '#8b5cf6',     // purple
      'USER_REGISTER': '#10b981',   // green
      'PROFILE_UPDATE': '#f59e0b',  // amber
      'PRODUCT_CREATE': '#10b981',  // green
      'PRODUCT_UPDATE': '#3b82f6',  // blue
      'PRODUCT_DELETE': '#ef4444',  // red
      'ORDER_CREATE': '#10b981',    // green
      'ORDER_UPDATE': '#f59e0b',    // amber
      'PAYMENT_SUCCESS': '#10b981', // green
      'PAYMENT_FAILED': '#ef4444',  // red
    };
    
    return stats.logsByAction?.slice(0, 6).map(item => {
      const formattedAction = item.action.replace(/_/g, ' ');
      return {
        action: formattedAction,
        rawAction: item.action,
        count: item.count,
        fill: actionColors[item.action] || '#6b7280' // gray as default
      };
    }) || [];
  }, [stats.logsByAction]);

  const logsByEntityData = useMemo(() => {
    const colors = [
      "#3b82f6", // blue
      "#10b981", // green
      "#f59e0b", // amber
      "#ef4444", // red
      "#8b5cf6", // purple
      "#ec4899", // pink
    ];
    return stats.logsByEntity?.map((item, index) => ({
      name: item.entityType,
      value: item.count,
      color: colors[index % colors.length],
    })) || [];
  }, [stats.logsByEntity]);

  const topUsersData = useMemo(() => {
    return stats.topUsers?.slice(0, 5) || [];
  }, [stats.topUsers]);

  const handleExport = async () => {
    try {
      const doc = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
      
      // Add title
      doc.setFontSize(18);
      doc.text('Activity Logs Report', 14, 15);
      
      // Add metadata
      doc.setFontSize(10);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);
      doc.text(`Total Logs: ${totalLogs}`, 14, 27);
      if (actionFilter !== 'all') {
        doc.text(`Filter: ${actionFilter.replace(/_/g, ' ')}`, 14, 32);
      }
      
      // Prepare table data
      const tableData = logs.map(log => [
        new Date(log.created_at).toLocaleString(),
        log.action.replace(/_/g, ' '),
        log.user_name,
        log.user_role || 'N/A',
        log.entity_type || '-',
        log.details || '-',
        log.ip_address || '-'
      ]);
      
      // Add table using autoTable
      autoTable(doc, {
        startY: actionFilter !== 'all' ? 37 : 32,
        head: [['Timestamp', 'Action', 'User', 'Role', 'Entity', 'Details', 'IP Address']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [59, 130, 246], textColor: 255 },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 30 },
          2: { cellWidth: 30 },
          3: { cellWidth: 20 },
          4: { cellWidth: 25 },
          5: { cellWidth: 60 },
          6: { cellWidth: 25 }
        },
        margin: { left: 14, right: 14 }
      });
      
      // Save PDF
      doc.save(`activity-logs-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast.success("Logs exported as PDF successfully");
    } catch (error) {
      console.error('Export error:', error);
      toast.error("Failed to export logs");
    }
  };

  const handleCleanup = async () => {
    try {
      const result = await cleanupLogs(90).unwrap();
      toast.success(result.message || "Old logs cleaned up successfully");
    } catch (error) {
      toast.error("Failed to cleanup logs");
    }
  };

  const isLoading = logsLoading || statsLoading;

  if (isLoading) {
    return (
      <AdminDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading activity logs...</p>
          </div>
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Activity Logs</h1>
            <p className="text-muted-foreground">
              Monitor all system activities and user actions
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Export
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleCleanup}
              disabled={isCleaning}
            >
              {isCleaning ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Cleanup
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Logs</p>
                  <p className="text-2xl font-bold">{stats.totalLogs?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-bold">{stats.activeUsers?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Auth Events</p>
                  <p className="text-2xl font-bold">{stats.authEvents?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Entity Changes</p>
                  <p className="text-2xl font-bold">{stats.entityChanges?.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Logs by Action */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Logs by Action</CardTitle>
            </CardHeader>
            <CardContent>
              {logsByActionData.length > 0 ? (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={logsByActionData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="action" 
                        className="text-xs" 
                        tick={{ fontSize: 10 }}
                      />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {logsByActionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  No activity data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Logs by Entity */}
          <Card>
            <CardHeader>
              <CardTitle>By Entity Type</CardTitle>
            </CardHeader>
            <CardContent>
              {logsByEntityData.length > 0 ? (
                <>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={logsByEntityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {logsByEntityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1 mt-2">
                    {logsByEntityData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.name}
                        </div>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  No entity data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Top Users */}
        {topUsersData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Most Active Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {topUsersData.map((user, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary/50 border border-border"
                  >
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.count} actions · {user.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs by details or user..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {logActions.map((action) => (
                    <SelectItem key={action} value={action}>
                      {action.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={entityFilter} onValueChange={setEntityFilter}>
                <SelectTrigger className="w-full sm:w-[160px]">
                  <SelectValue placeholder="Entity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Entities</SelectItem>
                  <SelectItem value="Product">Product</SelectItem>
                  <SelectItem value="Order">Order</SelectItem>
                  <SelectItem value="Farm">Farm</SelectItem>
                  <SelectItem value="User">User</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearchQuery("");
                  setActionFilter("all");
                  setEntityFilter("all");
                  setCurrentPage(1);
                }}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Logs Table */}
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Entity</TableHead>
                  <TableHead className="hidden lg:table-cell">Details</TableHead>
                  <TableHead className="hidden xl:table-cell">IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.log_id}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getActionColor(log.action)} className="text-xs whitespace-nowrap">
                        {log.action.replace(/_/g, " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium">{log.user_name}</p>
                        {log.user_email && (
                          <p className="text-xs text-muted-foreground">{log.user_email}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getRoleBadge(log.user_role)}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {log.entity_type ? (
                        <span className="text-sm">
                          {log.entity_type}
                          {log.entity_id && <span className="text-muted-foreground"> #{log.entity_id}</span>}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell max-w-[250px] truncate text-sm text-muted-foreground">
                      {log.details}
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-xs text-muted-foreground font-mono">
                      {log.ip_address || "—"}
                    </TableCell>
                  </TableRow>
                ))}
                {logs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No logs found matching your filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            {logs.length > 0 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {logs.length} of {totalLogs.toLocaleString()} logs
                  {totalPages > 1 && ` • Page ${currentPage} of ${totalPages}`}
                </p>
                {totalPages > 1 && (
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (currentPage > 1) setCurrentPage((p) => p - 1);
                          }}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink
                              href="#"
                              isActive={currentPage === pageNum}
                              onClick={(e) => {
                                e.preventDefault();
                                setCurrentPage(pageNum);
                              }}
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      })}
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (currentPage < totalPages) setCurrentPage((p) => p + 1);
                          }}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminDashboardLayout>
  );
}
