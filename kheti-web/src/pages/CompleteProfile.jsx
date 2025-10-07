import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { User, Phone, MapPin, Loader2, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { useState, useMemo } from "react";
import { useCompleteOAuthProfileMutation } from "@/store/api/authApi";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/store/slices/authSlice";
import nepalLocationData from '@/Data/nepal_location.json';
import '../App.css';

const CompleteProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  
  const userId = searchParams.get('user_id');
  const email = searchParams.get('email');
  const role = searchParams.get('role');
  const googleFirstName = searchParams.get('firstName') || '';
  const googleLastName = searchParams.get('lastName') || '';
  
  const [firstName, setFirstName] = useState(googleFirstName);
  const [lastName, setLastName] = useState(googleLastName);
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [municipality, setMunicipality] = useState("");
  
  // For cascading dropdowns
  const [selectedProvinceId, setSelectedProvinceId] = useState(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);
  
  // Search states for dropdowns
  const [districtSearch, setDistrictSearch] = useState("");
  const [municipalitySearch, setMunicipalitySearch] = useState("");
  
  const [completeProfile, { isLoading, error }] = useCompleteOAuthProfileMutation();
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const isSellerRole = role === "FARMER" || role === "VENDOR";

  // Get available districts based on selected province
  const availableDistricts = useMemo(() => {
    if (!selectedProvinceId) return [];
    const selectedProvince = nepalLocationData.provinceList.find(
      p => p.id === selectedProvinceId
    );
    return selectedProvince ? selectedProvince.districtList : [];
  }, [selectedProvinceId]);

  // Filter districts based on search
  const filteredDistricts = useMemo(() => {
    if (!districtSearch) return availableDistricts;
    return availableDistricts.filter(d => 
      d.name.toLowerCase().includes(districtSearch.toLowerCase())
    );
  }, [availableDistricts, districtSearch]);

  // Get available municipalities based on selected district
  const availableMunicipalities = useMemo(() => {
    if (!selectedDistrictId) return [];
    const district = availableDistricts.find(d => d.id === selectedDistrictId);
    return district ? district.municipalityList : [];
  }, [selectedDistrictId, availableDistricts]);

  const handleProvinceChange = (e) => {
    const provinceId = parseInt(e.target.value);
    setSelectedProvinceId(provinceId);
    const selectedProvince = nepalLocationData.provinceList.find(p => p.id === provinceId);
    setProvince(selectedProvince?.name || "");
    // Reset district and municipality when province changes
    setDistrict("");
    setMunicipality("");
    setSelectedDistrictId(null);
  };

  const handleDistrictChange = (e) => {
    const districtId = parseInt(e.target.value);
    setSelectedDistrictId(districtId);
    const selectedDistrict = availableDistricts.find(d => d.id === districtId);
    setDistrict(selectedDistrict?.name || "");
    // Reset municipality when district changes
    setMunicipality("");
  };

  const handleMunicipalityChange = (e) => {
    const municipalityId = parseInt(e.target.value);
    const selectedMunicipality = availableMunicipalities.find(m => m.id === municipalityId);
    setMunicipality(selectedMunicipality?.name || "");
  };

  // Filter municipalities based on search
  const filteredMunicipalities = useMemo(() => {
    if (!municipalitySearch) return availableMunicipalities;
    return availableMunicipalities.filter(m => 
      m.name.toLowerCase().includes(municipalitySearch.toLowerCase())
    );
  }, [availableMunicipalities, municipalitySearch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");
    setSuccessMessage("");

    try {
      const startTime = Date.now();
      
      const profileData = {
        user_id: parseInt(userId),
        role,
        first_name: firstName,
        last_name: lastName,
        phone,
      };

      if (isSellerRole) {
        profileData.province = province;
        profileData.district = district;
        profileData.municipality = municipality;
      }

      const result = await completeProfile(profileData).unwrap();
      
      // Ensure minimum 1 second loading time
      const elapsedTime = Date.now() - startTime;
      if (elapsedTime < 1000) {
        await new Promise(resolve => setTimeout(resolve, 1000 - elapsedTime));
      }
      
      // Dispatch credentials to Redux store to log the user in
      if (result.token && result.user) {
        dispatch(setCredentials({
          user: result.user,
          token: result.token
        }));
      }

      setSuccessMessage("Profile completed successfully! Redirecting...");
      
      setTimeout(() => {
        if (role === 'FARMER') {
          navigate('/farmer/dashboard');
        } else if (role === 'VENDOR') {
          navigate('/vendor/dashboard');
        } else {
          navigate('/');
        }
      }, 1500);
    } catch (err) {
      console.error('Profile completion failed:', err);
      setValidationError(err.data?.error || 'Failed to complete profile. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img src="/khetipng4.png" alt="Kheti Logo" className="h-16 w-auto" />
        </div>

        <Card className="border-0 shadow-xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
            <CardDescription>
              {role === 'FARMER' 
                ? 'Fill in your details to complete farmer registration'
                : role === 'VENDOR'
                ? 'Fill in your details to complete vendor registration'
                : 'Fill in your details to complete registration'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Success Message */}
            {successMessage && (
              <div className="mb-5 flex items-center gap-2 p-3 bg-primary/10 text-primary rounded-lg text-sm animate-fade-in">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Message */}
              {(validationError || error) && (
                <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{validationError || error.data?.error || 'Something went wrong'}</span>
                </div>
              )}

              {/* Email Display */}
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{email}</p>
              </div>

              {/* First Name */}
              <div className="space-y-2">
                <Label htmlFor="firstName" className="font-medium">First Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="Ram"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="pl-10 h-11 rounded-lg shadow-sm transition-all duration-200 hover:border-primary/50 hover:shadow-md focus:shadow-md"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <Label htmlFor="lastName" className="font-medium">Last Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Shrestha"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="pl-10 h-11 rounded-lg shadow-sm transition-all duration-200 hover:border-primary/50 hover:shadow-md focus:shadow-md"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="font-medium">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10 h-11 rounded-lg shadow-sm transition-all duration-200 hover:border-primary/50 hover:shadow-md focus:shadow-md"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Farmer-specific fields */}
              {isSellerRole && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="province" className="font-medium">Province</Label>
                    <Select
                      value={selectedProvinceId?.toString() || ""}
                      onValueChange={(value) => {
                        const provinceId = parseInt(value);
                        setSelectedProvinceId(provinceId);
                        const selectedProvince = nepalLocationData.provinceList.find(p => p.id === provinceId);
                        setProvince(selectedProvince?.name || "");
                        setDistrict("");
                        setMunicipality("");
                        setSelectedDistrictId(null);
                      }}
                      disabled={isLoading}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Province" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[250px] overflow-y-auto">
                        {nepalLocationData.provinceList.map((prov) => (
                          <SelectItem key={prov.id} value={prov.id.toString()}>
                            {prov.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="district" className="font-medium">District</Label>
                    <Select
                      value={selectedDistrictId?.toString() || ""}
                      onValueChange={(value) => {
                        const districtId = parseInt(value);
                        setSelectedDistrictId(districtId);
                        const selectedDistrict = availableDistricts.find(d => d.id === districtId);
                        setDistrict(selectedDistrict?.name || "");
                        setMunicipality("");
                        setDistrictSearch("");
                      }}
                      disabled={isLoading || !selectedProvinceId}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={!selectedProvinceId ? 'Please select province first' : 'Select District'} />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]" position="popper" align="start" sideOffset={4}>
                        <div className="flex items-center border-b px-3 pb-2 pt-2 sticky top-0 bg-background z-10">
                          <Input
                            placeholder="Search district..."
                            value={districtSearch}
                            onChange={(e) => setDistrictSearch(e.target.value)}
                            className="h-8"
                            onKeyDown={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-[250px] overflow-y-auto">
                          {filteredDistricts.length > 0 ? (
                            filteredDistricts.map((dist) => (
                              <SelectItem key={dist.id} value={dist.id.toString()}>
                                {dist.name}
                              </SelectItem>
                            ))
                          ) : (
                            <div className="py-6 text-center text-sm text-muted-foreground">
                              No district found
                            </div>
                          )}
                        </div>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="municipality" className="font-medium">Municipality</Label>
                    <Select
                      value={municipality ? availableMunicipalities.find(m => m.name === municipality)?.id.toString() || "" : ""}
                      onValueChange={(value) => {
                        const municipalityId = parseInt(value);
                        const selectedMunicipality = availableMunicipalities.find(m => m.id === municipalityId);
                        setMunicipality(selectedMunicipality?.name || "");
                        setMunicipalitySearch("");
                      }}
                      disabled={isLoading || !selectedDistrictId}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={!selectedDistrictId ? 'Please select district first' : 'Select Municipality'} />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]" position="popper" align="start" sideOffset={4}>
                        <div className="flex items-center border-b px-3 pb-2 pt-2 sticky top-0 bg-background z-10">
                          <Input
                            placeholder="Search municipality..."
                            value={municipalitySearch}
                            onChange={(e) => setMunicipalitySearch(e.target.value)}
                            className="h-8"
                            onKeyDown={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-[250px] overflow-y-auto">
                          {filteredMunicipalities.length > 0 ? (
                            filteredMunicipalities.map((mun) => (
                              <SelectItem key={mun.id} value={mun.id.toString()}>
                                {mun.name}
                              </SelectItem>
                            ))
                          ) : (
                            <div className="py-6 text-center text-sm text-muted-foreground">
                              No municipality found
                            </div>
                          )}
                        </div>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <Button 
                type="submit" 
                className="w-full mt-6 h-11 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-medium" 
                size="lg" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Completing Profile...
                  </>
                ) : (
                  <>
                    Complete Registration
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CompleteProfile;
