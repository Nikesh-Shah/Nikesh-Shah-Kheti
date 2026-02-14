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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import locationData from "@/Data/nepal_location.json";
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
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [editData, setEditData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    province: "",
    district: "",
    municipality: "",
  });
  
  // Location dropdown states
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [filteredDistricts, setFilteredDistricts] = useState([]);
  const [filteredMunicipalities, setFilteredMunicipalities] = useState([]);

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
      
      // Initialize location dropdowns
      const province = locationData.provinceList.find(p => p.name === profileData.province);
      if (province) {
        setSelectedProvince(province);
        setFilteredDistricts(province.districtList);
        
        const district = province.districtList.find(d => d.name === profileData.district);
        if (district) {
          setSelectedDistrict(district);
          setFilteredMunicipalities(district.municipalityList);
        }
      }
    }
  }, [profileData]);

  const handleInputChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleProvinceChange = (provinceName) => {
    const province = locationData.provinceList.find(p => p.name === provinceName);
    setSelectedProvince(province);
    setFilteredDistricts(province?.districtList || []);
    setFilteredMunicipalities([]);
    setSelectedDistrict(null);
    setEditData(prev => ({ ...prev, province: provinceName, district: "", municipality: "" }));
  };
  
  const handleDistrictChange = (districtName) => {
    const district = filteredDistricts.find(d => d.name === districtName);
    setSelectedDistrict(district);
    setFilteredMunicipalities(district?.municipalityList || []);
    setEditData(prev => ({ ...prev, district: districtName, municipality: "" }));
  };
  
  const handleMunicipalityChange = (municipalityName) => {
    setEditData(prev => ({ ...prev, municipality: municipalityName }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File too large", {
          description: "Please select an image smaller than 5MB.",
        });
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    const farmerId = user?.farmer?.farmer_id || farmerData?.farmer_id;
    
    if (!farmerId) {
      toast.error("Error", {
        description: "Farmer profile not found.",
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('first_name', editData.firstName);
      formData.append('last_name', editData.lastName);
      formData.append('phone', editData.phone);
      formData.append('province', editData.province);
      formData.append('district', editData.district);
      formData.append('municipality', editData.municipality);
      
      if (imageFile) {
        formData.append('profile_image', imageFile);
      }

      const result = await updateFarmer({
        farmerId: farmerId,
        formData,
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
            profile_image: result.data?.profile_image || user.farmer.profile_image,
          }
        },
        token: localStorage.getItem("token"),
      }));

      setIsEditing(false);
      setImageFile(null);
      setImagePreview(null);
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
    
    // Reset location dropdowns
    const province = locationData.provinceList.find(p => p.name === profileData.province);
    if (province) {
      setSelectedProvince(province);
      setFilteredDistricts(province.districtList);
      
      const district = province.districtList.find(d => d.name === profileData.district);
      if (district) {
        setSelectedDistrict(district);
        setFilteredMunicipalities(district.municipalityList);
      }
    }
    
    setImageFile(null);
    setImagePreview(null);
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
                    <AvatarImage src={imagePreview || profileData.profileImage} />
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                      {profileData.firstName?.charAt(0) || 'F'}{profileData.lastName?.charAt(0) || 'N'}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && (
                    <>
                      <input
                        type="file"
                        id="profile-image-input"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <button 
                        type="button"
                        onClick={() => document.getElementById('profile-image-input')?.click()}
                        className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:bg-primary/90 transition-colors"
                      >
                        <Camera className="h-4 w-4" />
                      </button>
                    </>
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
                    {isEditing ? (
                      <Select
                        value={editData.province}
                        onValueChange={handleProvinceChange}
                        disabled={isUpdating}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Province" />
                        </SelectTrigger>
                        <SelectContent>
                          {locationData.provinceList.map((province) => (
                            <SelectItem key={province.id} value={province.name}>
                              {province.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          value={profileData.province}
                          disabled
                          className="pl-10"
                        />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="district">District</Label>
                    {isEditing ? (
                      <Select
                        value={editData.district}
                        onValueChange={handleDistrictChange}
                        disabled={!editData.province || isUpdating}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select District" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredDistricts.map((district) => (
                            <SelectItem key={district.id} value={district.name}>
                              {district.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={profileData.district}
                        disabled
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="municipality">Municipality</Label>
                    {isEditing ? (
                      <Select
                        value={editData.municipality}
                        onValueChange={handleMunicipalityChange}
                        disabled={!editData.district || isUpdating}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Municipality" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredMunicipalities.map((municipality) => (
                            <SelectItem key={municipality.id} value={municipality.name}>
                              {municipality.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={profileData.municipality}
                        disabled
                      />
                    )}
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
