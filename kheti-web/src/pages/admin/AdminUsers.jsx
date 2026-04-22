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
  Phone,
  MapPin,
  Calendar,
  Clock,
  Package,
  ShoppingCart,
  User,
  Store,
  Pencil,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useGetAllUsersQuery, useDeleteUserMutation, useVerifyVendorMutation, useUpdateUserMutation } from "@/store/api/userApi";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { toast } from "sonner";

export default function AdminUsers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [verifyingUserId, setVerifyingUserId] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editForm, setEditForm] = useState({
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
    province: "",
    district: "",
    municipality: "",
    city: "",
    address: "",
  });
  const [documentPreview, setDocumentPreview] = useState({
    open: false,
    title: "",
    url: "",
  });

  // API hooks
  const { data: usersData, isLoading: usersLoading, refetch: refetchUsers } = useGetAllUsersQuery(undefined, {
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const { data: productsData } = useGetAllProductsQuery();
  const { data: ordersData } = useGetAllOrdersQuery();
  const [deleteUser] = useDeleteUserMutation();
  const [verifyVendor] = useVerifyVendorMutation();
  const [updateUser] = useUpdateUserMutation();

  const users = useMemo(() => usersData || [], [usersData]);
  const products = useMemo(() => productsData || [], [productsData]);
  const orders = useMemo(() => ordersData || [], [ordersData]);

  // Calculate stats
  const stats = useMemo(() => {
    const farmers = users.filter(u => u.role === 'FARMER');
    const vendors = users.filter(u => u.role === 'VENDOR');
    const buyers = users.filter(u => u.role === 'BUYER');
    const totalUsers = farmers.length + vendors.length + buyers.length;
    
    // Pending approval could be users with incomplete profiles or recently joined
    const recentUsers = users.filter(u => {
      const joinedRecently = (Date.now() - new Date(u.created_at || u.createdAt).getTime()) < 7 * 24 * 60 * 60 * 1000; // 7 days
      return joinedRecently && u.role !== 'ADMIN';
    });

    return {
      totalUsers,
      farmers: farmers.length,
      vendors: vendors.length,
      buyers: buyers.length,
      pendingApproval: recentUsers.length,
    };
  }, [users]);

  // Prepare users data with additional info
  const usersTableData = useMemo(() => {
    return users
      .filter(u => u.role !== 'ADMIN') // Don't show admin users
      .map(user => {
        const userProducts = products.filter(p => p.farmer?.user_id === user.user_id);
        const userOrders = orders.filter(o => o.user_id === user.user_id);
        
        const timeDiff = Date.now() - new Date(user.updated_at || user.created_at).getTime();
        const lastActive = timeDiff < 3600000 
          ? `${Math.floor(timeDiff / 60000)} min ago`
          : timeDiff < 86400000
          ? `${Math.floor(timeDiff / 3600000)} hours ago`
          : `${Math.floor(timeDiff / 86400000)} days ago`;

        // Determine status based on role/activity
        const isRecent = (Date.now() - new Date(user.created_at).getTime()) < 7 * 24 * 60 * 60 * 1000;
        const status = user.role === 'VENDOR'
          ? (user.vendor?.is_verified ? 'active' : 'pending')
          : (isRecent ? 'pending' : 'active');

        const fullName = user.first_name && user.last_name 
          ? `${user.first_name} ${user.last_name}` 
          : 'N/A';

        const profile = user.farmer || user.vendor || user.buyer || {};

        return {
          id: user.user_id,
          name: fullName,
          email: user.email,
          role: user.role.toLowerCase(),
          status,
          isVerified: user.role === 'VENDOR' ? Boolean(user.vendor?.is_verified) : null,
          panImage: user.vendor?.pan_image || null,
          licenseImage: user.vendor?.license_image || null,
          farms: userProducts.length,
          orders: userOrders.length,
          joinDate: new Date(user.created_at).toLocaleDateString('en-GB'),
          lastActive,
          location: profile.district && profile.province 
            ? `${profile.district}, ${profile.province}` 
            : profile.city || 'N/A',
          // Extra detail fields
          phone: profile.phone || 'N/A',
          province: profile.province || 'N/A',
          district: profile.district || 'N/A',
          municipality: profile.municipality || profile.address || 'N/A',
          city: profile.city || 'N/A',
          userProducts,
          userOrders,
          raw: user,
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

  const openDetailDialog = (user) => {
    setSelectedUser(user);
    setDetailDialogOpen(true);
  };

  const openEditDialog = (user) => {
    setUserToEdit(user);
    setEditForm({
      email: user.email || "",
      first_name: user.raw?.first_name || "",
      last_name: user.raw?.last_name || "",
      phone: user.phone || "",
      province: user.province || "",
      district: user.district || "",
      municipality: user.municipality || "",
      city: user.city || "",
      address: user.raw?.buyer?.address || "",
    });
    setEditDialogOpen(true);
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

  const handleVerifyVendor = async (userId) => {
    setVerifyingUserId(userId);
    try {
      await verifyVendor(userId).unwrap();
      await refetchUsers();
      toast.success("Vendor verified successfully");
    } catch (error) {
      console.error("Failed to verify vendor:", error);
      toast.error(error?.data?.message || "Failed to verify vendor");
    } finally {
      setVerifyingUserId(null);
    }
  };

  const handleUpdateUser = async () => {
    if (!userToEdit) return;

    setIsUpdating(true);
    try {
      await updateUser({
        id: userToEdit.id,
        email: editForm.email,
        first_name: editForm.first_name,
        last_name: editForm.last_name,
        phone: editForm.phone,
        province: editForm.province,
        district: editForm.district,
        municipality: editForm.municipality,
        city: editForm.city,
        address: editForm.address,
      }).unwrap();

      toast.success("User updated successfully");
      setEditDialogOpen(false);
      setUserToEdit(null);
    } catch (error) {
      console.error("Failed to update user:", error);
      toast.error(error?.data?.message || "Failed to update user");
    } finally {
      setIsUpdating(false);
    }
  };

  const openDocumentPreview = (title, url) => {
    if (!url) return;
    setDocumentPreview({ open: true, title, url });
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
            Manage farmers, vendors, buyers, and their accounts
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-5">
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
                  <Store className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vendors</p>
                  <p className="text-2xl font-bold">{stats.vendors.toLocaleString()}</p>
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
                <TabsTrigger value="vendor">
                  Vendors ({filterUsers("vendor").length})
                </TabsTrigger>
                <TabsTrigger value="buyer">
                  Buyers ({filterUsers("buyer").length})
                </TabsTrigger>
              </TabsList>

              {["all", "farmer", "vendor", "buyer"].map((tab) => (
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
                                  ) : user.role === "vendor" ? (
                                    <Store className="mr-1 h-3 w-3" />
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
                                {user.role === "buyer" ? user.orders : user.farms}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {user.location}
                              </TableCell>
                              <TableCell>{user.joinDate}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {user.lastActive}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {user.role === "vendor" && !user.isVerified && (
                                    <Button
                                      size="sm"
                                      onClick={() => handleVerifyVendor(user.id)}
                                      disabled={verifyingUserId === user.id}
                                    >
                                      {verifyingUserId === user.id ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      ) : (
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                      )}
                                      Approve
                                    </Button>
                                  )}
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon">
                                        <MoreHorizontal className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onClick={() => openDetailDialog(user)}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        View Details
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => openEditDialog(user)}>
                                        <Pencil className="mr-2 h-4 w-4" />
                                        Edit User
                                      </DropdownMenuItem>
                                      {user.role === "vendor" && !user.isVerified && (
                                        <DropdownMenuItem
                                          onClick={() => handleVerifyVendor(user.id)}
                                          disabled={verifyingUserId === user.id}
                                        >
                                          {verifyingUserId === user.id ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                          ) : (
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                          )}
                                          Verify Vendor
                                        </DropdownMenuItem>
                                      )}
                                      <DropdownMenuItem
                                        className="text-destructive"
                                        onClick={() => openDeleteDialog(user.id, user.name)}
                                      >
                                        <Ban className="mr-2 h-4 w-4" />
                                        Delete User
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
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

      {/* User Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              {selectedUser?.name}
            </DialogTitle>
            <DialogDescription>{selectedUser?.email}</DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-4 pt-1">
              {/* Role & Status */}
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="capitalize gap-1">
                  {selectedUser.role === 'farmer'
                    ? <Tractor className="h-3 w-3" />
                    : selectedUser.role === 'vendor'
                    ? <Store className="h-3 w-3" />
                    : <ShoppingBag className="h-3 w-3" />}
                  {selectedUser.role}
                </Badge>
                <Badge variant={selectedUser.status === 'active' ? 'default' : 'secondary'} className="capitalize">
                  {selectedUser.status}
                </Badge>
                {selectedUser.role === 'vendor' && (
                  <Badge variant={selectedUser.isVerified ? 'default' : 'secondary'}>
                    {selectedUser.isVerified ? 'Verified' : 'Pending Verification'}
                  </Badge>
                )}
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                  <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="text-sm font-medium">{selectedUser.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="text-sm font-medium">{selectedUser.location}</p>
                  </div>
                </div>
                {(selectedUser.role === 'farmer' || selectedUser.role === 'vendor') && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Municipality</p>
                      <p className="text-sm font-medium">{selectedUser.municipality}</p>
                    </div>
                  </div>
                )}
                {selectedUser.role === 'buyer' && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">City</p>
                      <p className="text-sm font-medium">{selectedUser.city}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Joined</p>
                    <p className="text-sm font-medium">{selectedUser.joinDate}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
                  <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Last Active</p>
                    <p className="text-sm font-medium">{selectedUser.lastActive}</p>
                  </div>
                </div>
              </div>

              {selectedUser.role === 'vendor' && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Vendor Documents</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg border border-border">
                      <p className="text-xs text-muted-foreground">PAN</p>
                      <p className="text-sm font-medium mb-1">
                        {selectedUser.panImage ? 'Uploaded' : 'Not uploaded'}
                      </p>
                      {selectedUser.panImage && (
                        <button
                          type="button"
                          onClick={() => openDocumentPreview("PAN Image", selectedUser.panImage)}
                          className="text-xs text-primary hover:underline"
                        >
                          View PAN image
                        </button>
                      )}
                    </div>
                    <div className="p-3 rounded-lg border border-border">
                      <p className="text-xs text-muted-foreground">License</p>
                      <p className="text-sm font-medium mb-1">
                        {selectedUser.licenseImage ? 'Uploaded' : 'Not uploaded'}
                      </p>
                      {selectedUser.licenseImage && (
                        <button
                          type="button"
                          onClick={() => openDocumentPreview("License Image", selectedUser.licenseImage)}
                          className="text-xs text-primary hover:underline"
                        >
                          View license image
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Activity Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  {selectedUser.role === 'buyer' ? (
                    <ShoppingCart className="h-5 w-5 text-primary" />
                  ) : (
                    <Package className="h-5 w-5 text-primary" />
                  )}
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {selectedUser.role === 'buyer' ? 'Orders Placed' : 'Products Listed'}
                    </p>
                    <p className="text-xl font-bold">
                      {selectedUser.role === 'buyer' ? selectedUser.orders : selectedUser.farms}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border">
                  <Mail className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium truncate max-w-[130px]">{selectedUser.email}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                <li>Products (if seller)</li>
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

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user details. Changes apply to the selected profile.
            </DialogDescription>
          </DialogHeader>

          {userToEdit && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium">Email</label>
                <Input
                  value={editForm.email}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="user@example.com"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">First name</label>
                <Input
                  value={editForm.first_name}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, first_name: e.target.value }))}
                  placeholder="First name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Last name</label>
                <Input
                  value={editForm.last_name}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, last_name: e.target.value }))}
                  placeholder="Last name"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Phone</label>
                <Input
                  value={editForm.phone}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="Phone"
                />
              </div>

              {(userToEdit.role === "farmer" || userToEdit.role === "vendor") && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Province</label>
                    <Input
                      value={editForm.province}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, province: e.target.value }))}
                      placeholder="Province"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">District</label>
                    <Input
                      value={editForm.district}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, district: e.target.value }))}
                      placeholder="District"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Municipality</label>
                    <Input
                      value={editForm.municipality}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, municipality: e.target.value }))}
                      placeholder="Municipality"
                    />
                  </div>
                </>
              )}

              {userToEdit.role === "buyer" && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">City</label>
                    <Input
                      value={editForm.city}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, city: e.target.value }))}
                      placeholder="City"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <label className="text-sm font-medium">Address</label>
                    <Input
                      value={editForm.address}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, address: e.target.value }))}
                      placeholder="Address"
                    />
                  </div>
                </>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} disabled={isUpdating}>
              Cancel
            </Button>
            <Button onClick={handleUpdateUser} disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document Preview Dialog */}
      <Dialog
        open={documentPreview.open}
        onOpenChange={(open) =>
          setDocumentPreview((prev) => ({ ...prev, open }))
        }
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{documentPreview.title}</DialogTitle>
          </DialogHeader>
          <div className="rounded-md border bg-muted/20 p-2">
            {documentPreview.url ? (
              <img
                src={documentPreview.url}
                alt={documentPreview.title}
                className="mx-auto max-h-[70vh] w-auto rounded object-contain"
              />
            ) : (
              <p className="text-sm text-muted-foreground">No document available.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AdminDashboardLayout>
  );
}
