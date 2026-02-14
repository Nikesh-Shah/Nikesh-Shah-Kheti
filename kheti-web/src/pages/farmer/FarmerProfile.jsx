import { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Camera,
  Save,
  X,
  Edit2,
  Calendar,
  Briefcase,
  Loader2
} from "lucide-react";
import { useGetFarmerByUserIdQuery, useUpdateFarmerMutation } from "@/store/api/userApi";
import { setCredentials } from "@/store/slices/authSlice";

const FarmerProfile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    province: "",
    district: "",
    municipality: "",
  });

  // Fetch farmer data & update mutation
  const { data: farmerData, isLoading } = useGetFarmerByUserIdQuery(user?.id, {
    skip: !user?.id,
  });
  const [updateFarmer, { isLoading: isUpdating }] = useUpdateFarmerMutation();

  // Profile data from current user + farmer data
  const profileData = useMemo(() => {
    if (!user) return null;
    
    return {
      firstName: user.farmer?.first_name || farmerData?.first_name || "",
      lastName: user.farmer?.last_name || farmerData?.last_name || "",
      email: user.email || "",
      phone: user.farmer?.phone || farmerData?.phone || "",
      province: user.farmer?.province || farmerData?.province || "",
      district: user.farmer?.district || farmerData?.district || "",
      municipality: user.farmer?.municipality || farmerData?.municipality || "",
      profileImage: user.farmer?.profile_image || farmerData?.profile_image || "",
      joinedDate: (user.created_at || farmerData?.created_at) ? new Date(user.created_at || farmerData?.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : "",
    };
  }, [user, farmerData]);

  // Initialize edit data when profile data loads
  useEffect(() => {
    if (profileData) {
      setEditData({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phone: profileData.phone,
        province: profileData.province,
        district: profileData.district,
        municipality: profileData.municipality,
      });
    }
  }, [profileData]);

  const handleInputChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!user?.farmer?.id) {
      toast.error("Error", {
        description: "Farmer profile not found.",
      });
      return;
    }

    try {
      const result = await updateFarmer({
        farmerId: user.farmer.id,
        first_name: editData.firstName,
        last_name: editData.lastName,
        phone: editData.phone,
        province: editData.province,
        district: editData.district,
        municipality: editData.municipality,
      }).unwrap();

      // Update local auth state with new farmer data
      dispatch(setCredentials({
        user: {
          ...user,
          farmer: {
            ...user.farmer,
            first_name: editData.firstName,
            last_name: editData.lastName,
            phone: editData.phone,
            province: editData.province,
            district: editData.district,
            municipality: editData.municipality,
          }
        },
        token: localStorage.getItem("token"),
      }));

      setIsEditing(false);
      toast.success("Profile Updated", {
        description: "Your profile has been updated successfully.",
      });
    } catch (error) {
      toast.error("Update Failed", {
        description: error?.data?.message || error.message || "Failed to update profile.",
      });
    }
  };

  const handleCancel = () => {
    setEditData({
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      phone: profileData.phone,
      province: profileData.province,
      district: profileData.district,
      municipality: profileData.municipality,
    });
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading profile...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  if (!profileData) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Failed to load profile data</p>
        </div>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
            <p className="text-muted-foreground">Manage your personal information</p>
          </div>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="gap-2">
              <Edit2 className="h-4 w-4" />
              Edit Profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleCancel} 
                className="gap-2"
                disabled={isUpdating}
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                className="gap-2"
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Card */}
          <Card className="lg:col-span-1">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={profileData.profileImage} />
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                      {profileData.firstName?.charAt(0) || 'F'}{profileData.lastName?.charAt(0) || 'N'}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <button className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors">
                      <Camera className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <h2 className="mt-4 text-xl font-semibold text-foreground">
                  {profileData.firstName} {profileData.lastName}
                </h2>
                <p className="text-sm text-primary font-medium">Farmer</p>
                <p className="text-sm text-muted-foreground mt-1">{profileData.email}</p>
                
                <Separator className="my-4 w-full" />
                
                <div className="w-full space-y-3 text-left">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Joined:</span>
                    <span className="text-foreground">{profileData.joinedDate || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Location:</span>
                    <span className="text-foreground">{profileData.district || 'Not set'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Details Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details here</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Name Fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="firstName"
                      value={isEditing ? editData.firstName : profileData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      disabled={!isEditing || isUpdating}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="lastName"
                      value={isEditing ? editData.lastName : profileData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                      disabled={!isEditing || isUpdating}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      disabled={true}
                      className="pl-10 bg-muted"
                      title="Email cannot be changed"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      value={isEditing ? editData.phone : profileData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      disabled={!isEditing || isUpdating}
                      className="pl-10"
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Location Fields */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-foreground">Location</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="province">Province</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="province"
                        value={isEditing ? editData.province : profileData.province}
                        onChange={(e) => handleInputChange("province", e.target.value)}
                        disabled={!isEditing || isUpdating}
                        className="pl-10"
                        placeholder="Province"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="district">District</Label>
                    <Input
                      id="district"
                      value={isEditing ? editData.district : profileData.district}
                      onChange={(e) => handleInputChange("district", e.target.value)}
                      disabled={!isEditing || isUpdating}
                      placeholder="District"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="municipality">Municipality</Label>
                    <Input
                      id="municipality"
                      value={isEditing ? editData.municipality : profileData.municipality}
                      onChange={(e) => handleInputChange("municipality", e.target.value)}
                      disabled={!isEditing || isUpdating}
                      placeholder="Municipality"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Account Info */}
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-foreground">Account Information</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Input
                      value="Farmer"
                      disabled={true}
                      className="bg-muted"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Farmer ID</Label>
                    <Input
                      value={user?.farmer?.farmer_id || 'N/A'}
                      disabled={true}
                      className="bg-muted"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </FarmerDashboardLayout>
  );
};

export default FarmerProfile;
