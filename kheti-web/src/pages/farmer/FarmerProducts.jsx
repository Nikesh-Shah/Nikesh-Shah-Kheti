import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Plus, Edit, Trash2, Eye, Package, Loader2, Upload } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useEffect, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { 
  useGetAllProductsQuery, 
  useCreateProductMutation, 
  useUpdateProductMutation, 
  useDeleteProductMutation 
} from "@/store/api/productApi";
import { useGetAllCategoriesQuery } from "@/store/api/categoryApi";
import { useGetFarmerByUserIdQuery } from "@/store/api/userApi";

export default function FarmerProducts() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const isVendor = user?.role === "VENDOR";
  const { data: farmerData, isLoading: farmerLoading } = useGetFarmerByUserIdQuery(user?.id);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const revokeBlobPreview = (previewUrl) => {
    if (typeof previewUrl === "string" && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    categoryId: "",
    description: "",
    price: "",
    quantity: "",
    unit: "kg",
    harvestDate: "",
    productType: isVendor ? "OTHER" : "AGRI_PRODUCE",
    brand: "",
    model: "",
    composition: "",
    application: "",
    expiryDate: "",
  });

  // API hooks
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: categoriesData, isLoading: categoriesLoading } = useGetAllCategoriesQuery();
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  // Filter products for current farmer
  const myProducts = useMemo(() => {
    const farmerId = user?.farmer?.farmer_id || farmerData?.farmer_id;
    return productsData?.filter(p => p.farmer_id === farmerId) || [];
  }, [productsData, user?.farmer?.farmer_id, farmerData?.farmer_id]);

  const sortedProducts = useMemo(() => {
    if (!myProducts.length) return [];
    return [...myProducts].sort((a, b) => {
      const dateA = new Date(a.created_at || a.updated_at || a.harvest_date || a.expiry_date || 0).getTime();
      const dateB = new Date(b.created_at || b.updated_at || b.harvest_date || b.expiry_date || 0).getTime();
      if (dateB !== dateA) return dateB - dateA;
      return (b.product_id || 0) - (a.product_id || 0);
    });
  }, [myProducts]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageProducts = sortedProducts.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    setPage(1);
  }, [sortedProducts.length]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const categories = categoriesData || [];
  const filteredCategories = useMemo(() => {
    if (!isVendor) {
      return categories.filter((category) => ["FARMER", "BOTH", undefined].includes(category.audience));
    }
    return categories.filter((category) => category.audience === "VENDOR");
  }, [categories, isVendor]);

 
  // Calculate stats
  const stats = useMemo(() => {
    const available = myProducts.filter(p => p.status === 'AVAILABLE').length;
    const sold = myProducts.filter(p => p.status === 'SOLD_OUT').length;
    const totalViews = myProducts.reduce((sum, p) => sum + (p.views || 0), 0);

    return {
      total: myProducts.length,
      available,
      sold,
      totalViews,
    };
  }, [myProducts]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setImageFiles((prevFiles) => [...prevFiles, ...files]);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews((prevPreviews) => [...prevPreviews, ...newPreviews]);

    // Allows selecting the same file(s) again from the picker.
    e.target.value = "";
  };

  const handleRemoveImage = (index) => {
    revokeBlobPreview(imagePreviews[index]);
    setImageFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
    setImagePreviews(prevPreviews => prevPreviews.filter((_, i) => i !== index));
    if (thumbnailIndex === index) {
      setThumbnailIndex(0);
    } else if (thumbnailIndex > index) {
      setThumbnailIndex(thumbnailIndex - 1);
    }
  };

  const handleSetThumbnail = (index) => {
    setThumbnailIndex(index);
  };

  const resetForm = () => {
    imagePreviews.forEach(revokeBlobPreview);
    setFormData({
      name: "",
      categoryId: "",
      description: "",
      price: "",
      quantity: "",
      unit: "kg",
      harvestDate: "",
      productType: isVendor ? "OTHER" : "AGRI_PRODUCE",
      brand: "",
      model: "",
      composition: "",
      application: "",
      expiryDate: "",
    });
    setImageFiles([]);
    setImagePreviews([]);
    setThumbnailIndex(0);
    setSelectedProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('User object:', user);
    console.log('Farmer object:', farmerData);
    console.log('Farmer ID:', farmerData?.farmer_id);
    
    // Validate farmer_id
    const farmerId = user?.farmer?.farmer_id || farmerData?.farmer_id;
    if (!farmerId) {
      console.error('Farmer ID not found!', { user, farmerData });
      alert('Farmer profile not found. Please complete your profile first.');
      return;
    }
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('category_id', parseInt(formData.categoryId));
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', parseFloat(formData.price));
      formDataToSend.append('quantity', parseFloat(formData.quantity));
      formDataToSend.append('unit', formData.unit);
      formDataToSend.append('farmer_id', farmerId);
      formDataToSend.append('status', 'AVAILABLE');
      formDataToSend.append('product_type', formData.productType || (isVendor ? 'OTHER' : 'AGRI_PRODUCE'));
      formDataToSend.append('brand', formData.brand || '');
      formDataToSend.append('model', formData.model || '');
      formDataToSend.append('composition', formData.composition || '');
      formDataToSend.append('application', formData.application || '');
      if (formData.expiryDate) {
        formDataToSend.append('expiry_date', new Date(formData.expiryDate).toISOString());
      }
      if (formData.harvestDate) {
        formDataToSend.append('harvest_date', new Date(formData.harvestDate).toISOString());
      }
      
      // Append images with thumbnail indicator
      if (imageFiles.length > 0) {
        imageFiles.forEach((file) => {
          formDataToSend.append('images', file);
        });
        formDataToSend.append('thumbnail_index', thumbnailIndex.toString());
      }

      if (selectedProduct) {
        await updateProduct({ id: selectedProduct.product_id, data: formDataToSend }).unwrap();
        setIsEditOpen(false);
      } else {
        await createProduct(formDataToSend).unwrap();
        setIsAddOpen(false);
      }
      
      resetForm();
    } catch (error) {
      console.error('Failed to save product:', error);
      const backendMessage = error?.data?.details || error?.data?.error || error?.data?.message;
      alert(backendMessage || 'Failed to save product');
    }
  };

  const handleEdit = (product) => {
    imagePreviews.forEach(revokeBlobPreview);
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      categoryId: product.category_id?.toString() || "",
      description: product.description || "",
      price: product.price?.toString() || "",
      quantity: product.quantity?.toString() || "",
      unit: product.unit || "kg",
      harvestDate: product.harvest_date ? new Date(product.harvest_date).toISOString().split('T')[0] : "",
      productType: product.product_type || (isVendor ? 'OTHER' : 'AGRI_PRODUCE'),
      brand: product.brand || "",
      model: product.model || "",
      composition: product.composition || "",
      application: product.application || "",
      expiryDate: product.expiry_date ? new Date(product.expiry_date).toISOString().split('T')[0] : "",
    });
    
    // Load existing images if available
    const existingImageUrls = Array.isArray(product.image_urls) && product.image_urls.length > 0
      ? product.image_urls
      : (product.image_url ? [product.image_url] : []);

    if (existingImageUrls.length > 0) {
      setImagePreviews(existingImageUrls);
      setImageFiles([]);
      setThumbnailIndex(0);
    }
    
    setIsEditOpen(true);
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct(productToDelete.product_id).unwrap();
      setIsDeleteOpen(false);
      setProductToDelete(null);
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };

  const handleViewProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "default";
      case "SOLD_OUT":
        return "secondary";
      case "PENDING":
        return "outline";
      default:
        return "default";
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.category_id === categoryId);
    return category?.name || "Unknown";
  };

  if (productsLoading || categoriesLoading || farmerLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading products...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Products</h1>
            <p className="text-muted-foreground">
              {isVendor ? "Manage your input supply listings" : "Manage your crop listings and inventory"}
            </p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={(open) => {
            setIsAddOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4 pr-1">
                <div className="grid gap-2">
                  <Label htmlFor="productName">Product Name</Label>
                  <Input 
                    id="productName" 
                    placeholder={isVendor ? "e.g., Urea Fertilizer, Sprayer Pump" : "Enter product name"}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                {isVendor && (
                  <div className="grid gap-2">
                    <Label htmlFor="productType">Product Type</Label>
                    <Select value={formData.productType} onValueChange={(value) => setFormData({ ...formData, productType: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FERTILIZER">Fertilizer</SelectItem>
                        <SelectItem value="CHEMICAL">Chemical</SelectItem>
                        <SelectItem value="PESTICIDE">Pesticide</SelectItem>
                        <SelectItem value="EQUIPMENT">Equipment</SelectItem>
                        <SelectItem value="TOOLS">Tools</SelectItem>
                        <SelectItem value="SEEDS">Seeds</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.categoryId} onValueChange={(value) => setFormData({ ...formData, categoryId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCategories.map((category) => (
                        <SelectItem key={category.category_id} value={category.category_id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input 
                      id="quantity" 
                      type="number"
                      placeholder="100"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="liter">liter</SelectItem>
                        <SelectItem value="piece">piece</SelectItem>
                        {isVendor && <SelectItem value="bag">bag</SelectItem>}
                        {isVendor && <SelectItem value="packet">packet</SelectItem>}
                        <SelectItem value="dozen">dozen</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="price">Price per {formData.unit}</Label>
                  <Input 
                    id="price" 
                    type="number"
                    placeholder="Rs. 0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                {!isVendor && (
                  <div className="grid gap-2">
                    <Label htmlFor="harvestDate">Harvest Date</Label>
                    <Input 
                      id="harvestDate" 
                      type="date"
                      value={formData.harvestDate}
                      onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                    />
                  </div>
                )}
                {isVendor && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="brand">Brand</Label>
                      <Input
                        id="brand"
                        placeholder="e.g., IFFCO"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="model">Model</Label>
                      <Input
                        id="model"
                        placeholder="e.g., SP-250"
                        value={formData.model}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      />
                    </div>
                  </div>
                )}
                {isVendor && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="composition">Composition</Label>
                      <Input
                        id="composition"
                        placeholder="e.g., NPK 20-20-20"
                        value={formData.composition}
                        onChange={(e) => setFormData({ ...formData, composition: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="expiryDate">Expiry Date</Label>
                      <Input
                        id="expiryDate"
                        type="date"
                        value={formData.expiryDate}
                        onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      />
                    </div>
                  </div>
                )}
                {isVendor && (
                  <div className="grid gap-2">
                    <Label htmlFor="application">Application / Usage</Label>
                    <Textarea
                      id="application"
                      placeholder="How to use this input"
                      value={formData.application}
                      onChange={(e) => setFormData({ ...formData, application: e.target.value })}
                    />
                  </div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your product..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="image">Upload Thumbnail</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-muted-foreground">First image will be the thumbnail. Click any image to change thumbnail.</p>
                  {imagePreviews.length > 0 && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group aspect-square">
                            <img 
                              src={preview} 
                              alt={`Preview ${index + 1}`} 
                              className={`w-full h-full object-cover rounded cursor-pointer border-2 transition-all ${
                                thumbnailIndex === index ? 'border-primary shadow-md' : 'border-border hover:border-primary/50'
                              }`}
                              onClick={() => handleSetThumbnail(index)}
                            />
                            {thumbnailIndex === index && (
                              <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded font-semibold">
                                Thumbnail
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-sm font-bold"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => document.getElementById('image').click()}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add More Images
                      </Button>
                    </div>
                  )}
                </div>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    'Add Product'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit Dialog */}
          <Dialog open={isEditOpen} onOpenChange={(open) => {
            setIsEditOpen(open);
            if (!open) resetForm();
          }}>
            <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Product</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4 pr-1">
                <div className="grid gap-2">
                  <Label htmlFor="editProductName">Product Name</Label>
                  <Input 
                    id="editProductName" 
                    placeholder="Enter product name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                {isVendor && (
                  <div className="grid gap-2">
                    <Label htmlFor="editProductType">Product Type</Label>
                    <Select value={formData.productType} onValueChange={(value) => setFormData({ ...formData, productType: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FERTILIZER">Fertilizer</SelectItem>
                        <SelectItem value="CHEMICAL">Chemical</SelectItem>
                        <SelectItem value="PESTICIDE">Pesticide</SelectItem>
                        <SelectItem value="EQUIPMENT">Equipment</SelectItem>
                        <SelectItem value="TOOLS">Tools</SelectItem>
                        <SelectItem value="SEEDS">Seeds</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="editCategory">Category</Label>
                  <Select value={formData.categoryId} onValueChange={(value) => setFormData({ ...formData, categoryId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCategories.map((category) => (
                        <SelectItem key={category.category_id} value={category.category_id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="editQuantity">Quantity</Label>
                    <Input 
                      id="editQuantity" 
                      type="number"
                      placeholder="100"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="editUnit">Unit</Label>
                    <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="liter">liter</SelectItem>
                        <SelectItem value="piece">piece</SelectItem>
                        {isVendor && <SelectItem value="bag">bag</SelectItem>}
                        {isVendor && <SelectItem value="packet">packet</SelectItem>}
                        <SelectItem value="dozen">dozen</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="editPrice">Price per {formData.unit}</Label>
                  <Input 
                    id="editPrice" 
                    type="number"
                    placeholder="Rs. 0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                {!isVendor && (
                  <div className="grid gap-2">
                    <Label htmlFor="editHarvestDate">Harvest Date</Label>
                    <Input 
                      id="editHarvestDate" 
                      type="date"
                      value={formData.harvestDate}
                      onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                    />
                  </div>
                )}
                {isVendor && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="editBrand">Brand</Label>
                      <Input
                        id="editBrand"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="editModel">Model</Label>
                      <Input
                        id="editModel"
                        value={formData.model}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      />
                    </div>
                  </div>
                )}
                {isVendor && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="editComposition">Composition</Label>
                      <Input
                        id="editComposition"
                        value={formData.composition}
                        onChange={(e) => setFormData({ ...formData, composition: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="editExpiryDate">Expiry Date</Label>
                      <Input
                        id="editExpiryDate"
                        type="date"
                        value={formData.expiryDate}
                        onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      />
                    </div>
                  </div>
                )}
                {isVendor && (
                  <div className="grid gap-2">
                    <Label htmlFor="editApplication">Application / Usage</Label>
                    <Textarea
                      id="editApplication"
                      value={formData.application}
                      onChange={(e) => setFormData({ ...formData, application: e.target.value })}
                    />
                  </div>
                )}
                <div className="grid gap-2">
                  <Label htmlFor="editDescription">Description</Label>
                  <Textarea
                    id="editDescription"
                    placeholder="Describe your product..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="editImage">Upload Thumbnail</Label>
                  <Input
                    id="editImage"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-muted-foreground">First image will be the thumbnail. Click any image to change thumbnail.</p>
                  {imagePreviews.length > 0 && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative group aspect-square">
                            <img 
                              src={preview} 
                              alt={`Preview ${index + 1}`} 
                              className={`w-full h-full object-cover rounded cursor-pointer border-2 transition-all ${
                                thumbnailIndex === index ? 'border-primary shadow-md' : 'border-border hover:border-primary/50'
                              }`}
                              onClick={() => handleSetThumbnail(index)}
                            />
                            {thumbnailIndex === index && (
                              <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded font-semibold">
                                Thumbnail
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-sm font-bold"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => document.getElementById('editImage').click()}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add More Images
                      </Button>
                    </div>
                  )}
                </div>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Product'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total Products
                  </p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Eye className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Views</p>
                  <p className="text-2xl font-bold">{stats.totalViews}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Available</p>
                <p className="text-2xl font-bold text-primary">{stats.available}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Sold</p>
                <p className="text-2xl font-bold">{stats.sold}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle>Product Listings</CardTitle>
          </CardHeader>
          <CardContent>
            {sortedProducts.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>{isVendor ? 'Expiry Date' : 'Harvest Date'}</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageProducts.map((product) => (
                    <TableRow key={product.product_id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          {product.image_url && (
                            <img 
                              src={product.image_url} 
                              alt={product.name}
                              className="h-10 w-10 rounded object-cover"
                            />
                          )}
                          <span>{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getCategoryName(product.category_id)}</TableCell>
                      <TableCell>{product.quantity} {product.unit}</TableCell>
                      <TableCell>Rs. {product.price}/{product.unit}</TableCell>
                      <TableCell>
                        {isVendor
                          ? (product.expiry_date ? new Date(product.expiry_date).toLocaleDateString() : 'N/A')
                          : (product.harvest_date ? new Date(product.harvest_date).toLocaleDateString() : 'N/A')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(product.status)}>
                          {product.status?.toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>{product.views || 0}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewProduct(product.product_id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleEdit(product)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => handleDeleteClick(product)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="py-12 text-center text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No products yet</p>
                <p className="text-sm mt-1">Click "Add Product" to create your first listing</p>
              </div>
            )}

            {sortedProducts.length > 0 && (
              <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-sm text-muted-foreground">
                  Showing {startIndex + 1}-{Math.min(startIndex + pageSize, sortedProducts.length)} of {sortedProducts.length}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={safePage === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={safePage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={(open) => {
          setIsDeleteOpen(open);
          if (!open) setProductToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Product"
        description={`Are you sure you want to delete "${productToDelete?.name}"? This action cannot be undone.`}
        confirmText={isDeleting ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        variant="destructive"
      />
    </FarmerDashboardLayout>
  );
}
