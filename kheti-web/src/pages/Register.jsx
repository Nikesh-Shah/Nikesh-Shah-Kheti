import { Link, useNavigate } from "react-router-dom";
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
import { Mail, Lock, ArrowRight, AlertCircle, Eye, EyeOff, User, Phone, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { useState, useMemo } from "react";
import { useRegisterMutation } from "@/store/api/authApi";
import nepalLocationData from '@/Data/nepal_location.json';
import '../App.css'

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);
  
  // Step 1 data
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("BUYER");
  
  // Step 2 data
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  
  // Farmer specific fields
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [municipality, setMunicipality] = useState("");
  
  // For cascading dropdowns
  const [selectedProvinceId, setSelectedProvinceId] = useState(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);
  
  // Search states for dropdowns
  const [districtSearch, setDistrictSearch] = useState("");
  const [municipalitySearch, setMunicipalitySearch] = useState("");
  
  const [register, { isLoading, error }] = useRegisterMutation();
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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

  // Filter municipalities based on search
  const filteredMunicipalities = useMemo(() => {
    if (!municipalitySearch) return availableMunicipalities;
    return availableMunicipalities.filter(m => 
      m.name.toLowerCase().includes(municipalitySearch.toLowerCase())
    );
  }, [availableMunicipalities, municipalitySearch]);

  const handleStep1Submit = (e) => {
    e.preventDefault();
    setValidationError("");

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }

    // Go to step 2 for both buyers and farmers
    setStep(2);
  };

  const handleBuyerSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }

    try {
      const startTime = Date.now();
      
      const registrationData = {
        email,
        password,
        role: "BUYER",
        first_name: firstName,
        last_name: lastName,
        phone,
      };

      const result = await register(registrationData).unwrap();
      
      // Ensure minimum 1 second loading time
      const elapsedTime = Date.now() - startTime;
      if (elapsedTime < 1000) {
        await new Promise(resolve => setTimeout(resolve, 1000 - elapsedTime));
      }
      
      if (result.token) {
        localStorage.setItem('token', result.token);
      }

      if (result.user) {
        localStorage.setItem('user', JSON.stringify(result.user));
      }

      setSuccessMessage("Account created successfully! Redirecting...");
      
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      console.error('Registration failed:', err);
      setValidationError(err.data?.error || 'Registration failed. Please try again.');
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setValidationError("");
    setSuccessMessage("");

    try {
      const startTime = Date.now();
      
      const registrationData = {
        email,
        password,
        role,
        first_name: firstName,
        last_name: lastName,
        phone,
      };

      if (role === "FARMER" || role === "VENDOR") {
        registrationData.province = province;
        registrationData.district = district;
        registrationData.municipality = municipality;
      }

      const result = await register(registrationData).unwrap();
      
      // Ensure minimum 1 second loading time
      const elapsedTime = Date.now() - startTime;
      if (elapsedTime < 1000) {
        await new Promise(resolve => setTimeout(resolve, 1000 - elapsedTime));
      }
      
      if (result.token) {
        localStorage.setItem('token', result.token);
      }

      if (result.user) {
        localStorage.setItem('user', JSON.stringify(result.user));
      }

      setSuccessMessage("Account created successfully! Redirecting...");

      // Redirect based on role
      setTimeout(() => {
        switch (result.user.role) {
          case 'FARMER':
            navigate('/login');
            break;
          case 'VENDOR':
            navigate('/login');
            break;
          case 'BUYER':
            navigate('/login');
            break;
          default:
            navigate('/');
        }
      }, 1500);
    } catch (err) {
      console.error('Registration failed:', err);
      setValidationError(err.data?.error || 'Registration failed. Please try again.');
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
            <CardTitle className="text-2xl">Create Account</CardTitle>
            
            {/* Step Indicator */}
            <div className="mt-6 mb-2">
              <div className="flex items-center justify-center gap-2">
                {/* Step 1 */}
                <div className="flex items-center">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all ${
                      step === 1 
                        ? 'border-primary bg-primary text-white' 
                        : step > 1 
                        ? 'border-primary bg-primary text-white'
                        : 'border-muted-foreground/30 text-muted-foreground'
                    }`}>
                      {step > 1 ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <span className="text-sm font-semibold">1</span>
                      )}
                    </div>
                    <span className={`ml-2 text-sm font-medium ${
                      step === 1 ? 'text-foreground' : 'text-muted-foreground'
                    }`}>
                      Account
                    </span>
                  </div>

                  {/* Divider Line */}
                  <div className={`w-12 h-0.5 ${
                    step > 1 ? 'bg-primary' : 'bg-muted-foreground/30'
                  }`} />

                  {/* Step 2 */}
                  <div className="flex items-center">
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all ${
                      step === 2 
                        ? 'border-primary bg-primary text-white' 
                        : 'border-muted-foreground/30 text-muted-foreground'
                    }`}>
                      <span className="text-sm font-semibold">2</span>
                    </div>
                    <span className={`ml-2 text-sm font-medium ${
                      step === 2 ? 'text-foreground' : 'text-muted-foreground'
                    }`}>
                      Details
                    </span>
                  </div>
                </div>
              </div>
          </CardHeader>

          <CardContent>
            {/* Success Message */}
            {successMessage && (
              <div className="mb-5 flex items-center gap-2 p-3 bg-primary/10 text-primary rounded-lg text-sm animate-fade-in">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Step 1: Email, Password, Role Selection */}
            {step === 1 && (
              <form onSubmit={handleStep1Submit} className="space-y-5">
                {/* Error Message */}
                {(validationError || error) && (
                  <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{validationError || error.data?.error || 'Something went wrong'}</span>
                  </div>
                )}

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10"
                      required
                      minLength={8}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      disabled={isLoading}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10 pr-10"
                      required
                      minLength={8}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      disabled={isLoading}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Role Selection */}
                <div className="space-y-2">
                  <Label>Do you want to register as a Farmer, Vendor, or Consumer?</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole("BUYER")}
                      className={`py-2.5 px-4 rounded-lg border-2 transition-all font-medium cursor-pointer ${
                        role === "BUYER"
                          ? "border-primary bg-primary text-white"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      Buyer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("FARMER")}
                      className={`py-2.5 px-4 rounded-lg border-2 transition-all font-medium cursor-pointer ${
                        role === "FARMER"
                          ? "border-primary bg-primary text-white"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      Farmer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("VENDOR")}
                      className={`py-2.5 px-4 rounded-lg border-2 transition-all font-medium cursor-pointer ${
                        role === "VENDOR"
                          ? "border-primary bg-primary text-white"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      Vendor
                    </button>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-11 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-medium cursor-pointer" 
                  size="lg"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </form>
            )}

            {/* Step 2: Personal Details (for both Buyer and Farmer) */}
            {step === 2 && role === "BUYER" && (
              <form onSubmit={handleBuyerSubmit} className="space-y-5">
                {/* Error Message */}
                {(validationError || error) && (
                  <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{validationError || error.data?.error || 'Something went wrong'}</span>
                  </div>
                )}

                {/* First Name */}
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="Ram"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Shah"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="98XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 font-medium cursor-pointer"
                    size="lg"
                    onClick={() => setStep(1)}
                    disabled={isLoading}
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    className="w-full h-11 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-medium cursor-pointer" 
                    size="lg" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* Step 2: Personal Details for Sellers */}
            {step === 2 && role !== "BUYER" && (
              <form onSubmit={handleStep2Submit} className="space-y-5">
                {/* Error Message */}
                {(validationError || error) && (
                  <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    <span>{validationError || error.data?.error || 'Something went wrong'}</span>
                  </div>
                )}

                {/* First Name */}
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="Ram"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Shrestha"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="98XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {/* Seller-specific fields */}
                {role !== "BUYER" && (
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
                        <SelectTrigger className="w-full cursor-pointer">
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
                          setDistrictSearch(""); // Clear search after selection
                        }}
                        disabled={isLoading || !selectedProvinceId}
                      >
                        <SelectTrigger className="w-full cursor-pointer">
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
                          setMunicipalitySearch(""); // Clear search after selection
                        }}
                        disabled={isLoading || !selectedDistrictId}
                      >
                        <SelectTrigger className="w-full cursor-pointer">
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

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 font-medium cursor-pointer"
                    size="lg"
                    onClick={() => setStep(1)}
                    disabled={isLoading}
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    className="w-full h-11 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 font-medium cursor-pointer" 
                    size="lg" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            {/* Google Sign Up */}
            <Button
              type="button"
              variant="outline"
              className="w-full hover:bg-primary group cursor-pointer"
              size="lg"
              onClick={() => {
                setIsOAuthLoading(true);
                window.location.href = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/auth/google?role=${role}`;
              }}
              disabled={isLoading || isOAuthLoading}
            >
              {isOAuthLoading ? (
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              ) : (
                <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="var(--google-blue)"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="var(--google-green)"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="var(--google-yellow)"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="var(--google-red)"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span className="text-primary group-hover:text-white transition-colors">Continue with Google</span>
            </Button>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-primary hover:underline cursor-pointer"
              >
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;
