import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  MoreHorizontal,
  Eye,
  Ban,
  CheckCircle,
  Mail,
  Tractor,
  ShoppingBag,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useGetAllUsersQuery, useDeleteUserMutation } from "@/store/api/userApi";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { toast } from "sonner";

export default function AdminUsers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // API hooks
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();
  const { data: productsData } = useGetAllProductsQuery();
  const { data: ordersData } = useGetAllOrdersQuery();
  const [deleteUser] = useDeleteUserMutation();

  const users = useMemo(() => usersData || [], [usersData]);
  const products = useMemo(() => productsData || [], [productsData]);
  const orders = useMemo(() => ordersData || [], [ordersData]);

  // Calculate stats
  const stats = useMemo(() => {
    const farmers = users.filter(u => u.role === 'FARMER');
    const buyers = users.filter(u => u.role === 'BUYER');
    const totalUsers = farmers.length + buyers.length;
    
    // Pending approval could be users with incomplete profiles or recently joined
    const recentUsers = users.filter(u => {
      const joinedRecently = (Date.now() - new Date(u.createdAt).getTime()) < 7 * 24 * 60 * 60 * 1000; // 7 days
      return joinedRecently && u.role !== 'ADMIN';
    });

    return {
      totalUsers,
      farmers: farmers.length,
      buyers: buyers.length,
      pendingApproval: recentUsers.length,
    };
  }, [users]);

  // Prepare users data with additional info
  const usersTableData = useMemo(() => {
    return users
      .filter(u => u.role !== 'ADMIN') // Don't show admin users
      .map(user => {
        const userProducts = products.filter(p => p.farmer_id === user.user_id);
        const userOrders = orders.filter(o => o.user_id === user.user_id);
        
        const timeDiff = Date.now() - new Date(user.updated_at || user.created_at).getTime();
        const lastActive = timeDiff < 3600000 
          ? `${Math.floor(timeDiff / 60000)} min ago`
          : timeDiff < 86400000
          ? `${Math.floor(timeDiff / 3600000)} hours ago`
          : `${Math.floor(timeDiff / 86400000)} days ago`;

        // Determine status based on activity
        const isRecent = (Date.now() - new Date(user.created_at).getTime()) < 7 * 24 * 60 * 60 * 1000;
        const status = isRecent ? 'pending' : 'active';

        const fullName = user.first_name && user.last_name 
          ? `${user.first_name} ${user.last_name}` 
          : 'N/A';

        return {
          id: user.user_id,
          name: fullName,
          email: user.email,
          role: user.role.toLowerCase(),
          status,
          farms: userProducts.length,
          orders: userOrders.length,
          joinDate: new Date(user.created_at).toLocaleDateString('en-GB'),
          lastActive,
          location: user.district && user.province 
            ? `${user.district}, ${user.province}` 
            : user.city || 'N/A',
        };
      });
  }, [users, products, orders]);

  // Filter users by search and role
  const filterUsers = (role) => {
    let filtered = usersTableData;

    // Filter by role
    if (role && role !== "all") {
      filtered = filtered.filter(user => user.role === role);
    }

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        user.location.toLowerCase().includes(search)
      );
    }

    return filtered;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "default";
      case "pending":
        return "secondary";
      case "blocked":
        return "destructive";
      default:
        return "outline";
    }
  };

  const openDeleteDialog = (userId, userName) => {
    setUserToDelete({ id: userId, name: userName });
    setDeleteDialogOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    
    setIsDeleting(true);
    try {
      await deleteUser(userToDelete.id).unwrap();
      toast.success(`${userToDelete.name} has been deleted successfully`);
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (error) {
      console.error('Failed to delete user:', error);
      toast.error('Failed to delete user. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (usersLoading) {
    return (
      <AdminDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground">
            Manage farmers, buyers, and their accounts
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Tractor className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Farmers</p>
                  <p className="text-2xl font-bold">{stats.farmers.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Buyers</p>
                  <p className="text-2xl font-bold">{stats.buyers.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-yellow-500/10">
                  <UserCheck className="h-6 w-6 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Recently Joined
                  </p>
                  <p className="text-2xl font-bold">{stats.pendingApproval}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>All Users</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search users..." 
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all">
              <TabsList className="mb-4">
                <TabsTrigger value="all">
                  All Users ({filterUsers("all").length})
                </TabsTrigger>
                <TabsTrigger value="farmer">
                  Farmers ({filterUsers("farmer").length})
                </TabsTrigger>
                <TabsTrigger value="buyer">
                  Buyers ({filterUsers("buyer").length})
                </TabsTrigger>
              </TabsList>

              {["all", "farmer", "buyer"].map((tab) => (
                <TabsContent key={tab} value={tab}>
                  {filterUsers(tab === "all" ? undefined : tab).length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>User</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>
                            {tab === "buyer" ? "Orders" : "Products"}
                          </TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Joined</TableHead>
                          <TableHead>Last Active</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filterUsers(tab === "all" ? undefined : tab).map(
                          (user) => (
                            <TableRow key={user.id}>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{user.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {user.email}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="capitalize">
                                  {user.role === "farmer" ? (
                                    <Tractor className="mr-1 h-3 w-3" />
                                  ) : (
                                    <ShoppingBag className="mr-1 h-3 w-3" />
                                  )}
                                  {user.role}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={getStatusColor(user.status)}
                                  className="capitalize"
                                >
                                  {user.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {user.role === "farmer"
                                  ? user.farms
                                  : user.orders}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {user.location}
                              </TableCell>
                              <TableCell>{user.joinDate}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {user.lastActive}
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem>
                                      <Eye className="mr-2 h-4 w-4" />
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      onClick={() => openDeleteDialog(user.id, user.name)}
                                    >
                                      <Ban className="mr-2 h-4 w-4" />
                                      Delete User
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          )
                        )}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No users found</p>
                      {searchTerm && (
                        <p className="text-sm mt-2">Try adjusting your search</p>
                      )}
                    </div>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete User
            </DialogTitle>
            <DialogDescription className="pt-4">
              Are you sure you want to delete <span className="font-semibold text-foreground">{userToDelete?.name}</span>? 
              This action cannot be undone and will permanently delete:
              <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                <li>User account and profile</li>
                <li>All associated data</li>
                <li>Order history</li>
                <li>Products (if farmer)</li>
              </ul>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteUser}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Ban className="mr-2 h-4 w-4" />
                  Delete User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminDashboardLayout>
  );
}
