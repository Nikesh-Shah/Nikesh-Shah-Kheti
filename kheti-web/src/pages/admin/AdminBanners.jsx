import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useGetAllBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
} from "@/store/api/bannerApi";

const COLOR_PRESETS = [
  "#1f7a3e",
  "#2f9e44",
  "#0f172a",
  "#111827",
  "#1f2937",
  "#f3f4f6",
  "#e2e8f0",
  "#ffffff",
  "#fde68a",
  "#fb7185",
];

const emptyForm = {
  title: "",
  subtitle: "",
  backgroundColor: "#f3f4f6",
  textColor: "#0f172a",
  ctaText: "Explore more",
  ctaLink: "/marketplace",
  ctaBgColor: "#1f7a3e",
  ctaTextColor: "#ffffff",
  isActive: true,
  startAt: "",
  endAt: "",
  sortOrder: 0,
  imageFile: null,
};

const AdminBanners = () => {
  const { data: banners = [], isLoading } = useGetAllBannersQuery();
  const [createBanner, { isLoading: creating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation();
  const [deleteBanner, { isLoading: deleting }] = useDeleteBannerMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formState, setFormState] = useState(emptyForm);

  const sortedBanners = useMemo(() => {
    return [...banners].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }, [banners]);

  const resetForm = () => {
    setFormState(emptyForm);
    setEditingBanner(null);
  };

  const renderColorPicker = (label, value, onChange) => {
    return (
      <div className="grid gap-2">
        <Label>{label}</Label>
        <div className="flex items-center gap-3">
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="#1f7a3e"
          />
          <Input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-10 w-12 p-1"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={`${label}-${preset}`}
              type="button"
              onClick={() => onChange(preset)}
              className={`h-8 w-8 rounded-full border ${
                preset.toLowerCase() === value.toLowerCase()
                  ? "border-primary"
                  : "border-border"
              }`}
              style={{ backgroundColor: preset }}
              aria-label={`${label} ${preset}`}
            />
          ))}
        </div>
      </div>
    );
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (banner) => {
    setEditingBanner(banner);
    setFormState({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      backgroundColor: banner.background_color || "#f3f4f6",
      textColor: banner.text_color || "#0f172a",
      ctaText: banner.cta_text || "Explore more",
      ctaLink: banner.cta_link || "/marketplace",
      ctaBgColor: banner.cta_bg_color || "#1f7a3e",
      ctaTextColor: banner.cta_text_color || "#ffffff",
      isActive: banner.is_active ?? true,
      startAt: banner.start_at ? banner.start_at.slice(0, 16) : "",
      endAt: banner.end_at ? banner.end_at.slice(0, 16) : "",
      sortOrder: banner.sort_order || 0,
      imageFile: null,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (bannerId) => {
    try {
      await deleteBanner(bannerId).unwrap();
      toast.success("Banner deleted");
    } catch (error) {
      toast.error(error?.data?.error || "Failed to delete banner");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formState.title.trim()) {
      toast.error("Title is required");
      return;
    }

    const payload = new FormData();
    payload.append("title", formState.title);
    payload.append("subtitle", formState.subtitle || "");
    payload.append("background_color", formState.backgroundColor || "");
    payload.append("text_color", formState.textColor || "");
    payload.append("cta_text", formState.ctaText || "");
    payload.append("cta_link", formState.ctaLink || "");
    payload.append("cta_bg_color", formState.ctaBgColor || "");
    payload.append("cta_text_color", formState.ctaTextColor || "");
    payload.append("is_active", String(formState.isActive));
    payload.append("start_at", formState.startAt || "");
    payload.append("end_at", formState.endAt || "");
    payload.append("sort_order", String(formState.sortOrder || 0));
    if (formState.imageFile) {
      payload.append("image", formState.imageFile);
    }

    try {
      if (editingBanner) {
        await updateBanner({ id: editingBanner.banner_id, data: payload }).unwrap();
        toast.success("Banner updated");
      } else {
        await createBanner(payload).unwrap();
        toast.success("Banner created");
      }
      setDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error(error?.data?.error || "Failed to save banner");
    }
  };

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Homepage Banners</h1>
            <p className="text-sm text-muted-foreground">
              Manage sliding banners for the buyer homepage.
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button onClick={openCreate}>Add Banner</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingBanner ? "Edit Banner" : "Create Banner"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formState.title}
                    onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="subtitle">Subtitle</Label>
                  <Input
                    id="subtitle"
                    value={formState.subtitle}
                    onChange={(e) => setFormState({ ...formState, subtitle: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderColorPicker("Background color", formState.backgroundColor, (value) =>
                    setFormState({ ...formState, backgroundColor: value })
                  )}
                  {renderColorPicker("Text color", formState.textColor, (value) =>
                    setFormState({ ...formState, textColor: value })
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="image">Banner image (optional)</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormState({ ...formState, imageFile: e.target.files?.[0] || null })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="ctaText">CTA text</Label>
                    <Input
                      id="ctaText"
                      value={formState.ctaText}
                      onChange={(e) => setFormState({ ...formState, ctaText: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="ctaLink">CTA link</Label>
                    <Input
                      id="ctaLink"
                      value={formState.ctaLink}
                      onChange={(e) => setFormState({ ...formState, ctaLink: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderColorPicker("Button color", formState.ctaBgColor, (value) =>
                    setFormState({ ...formState, ctaBgColor: value })
                  )}
                  {renderColorPicker("Button text color", formState.ctaTextColor, (value) =>
                    setFormState({ ...formState, ctaTextColor: value })
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="startAt">Start time</Label>
                    <Input
                      id="startAt"
                      type="datetime-local"
                      value={formState.startAt}
                      onChange={(e) => setFormState({ ...formState, startAt: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="endAt">End time</Label>
                    <Input
                      id="endAt"
                      type="datetime-local"
                      value={formState.endAt}
                      onChange={(e) => setFormState({ ...formState, endAt: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <div className="grid gap-2">
                    <Label htmlFor="sortOrder">Sort order</Label>
                    <Input
                      id="sortOrder"
                      type="number"
                      value={formState.sortOrder}
                      onChange={(e) => setFormState({ ...formState, sortOrder: Number(e.target.value) })}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={formState.isActive}
                      onCheckedChange={(value) => setFormState({ ...formState, isActive: value })}
                    />
                    <span className="text-sm text-muted-foreground">Active</span>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={creating || updating}>
                    {editingBanner ? "Update" : "Create"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Banners</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading banners...</p>
            ) : sortedBanners.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Preview</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedBanners.map((banner) => (
                    <TableRow key={banner.banner_id}>
                      <TableCell>
                        <div
                          className="relative h-20 w-40 overflow-hidden rounded-lg border border-border"
                          style={banner.image_url
                            ? {
                                backgroundImage: `linear-gradient(90deg, rgba(15, 23, 42, 0.55), rgba(15, 23, 42, 0.05)), url(${banner.image_url})`,
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                              }
                            : { background: banner.background_color || "#e7f5ec" }
                          }
                        >
                          <div className="absolute inset-0 p-2">
                            <p
                              className="text-[10px] font-semibold line-clamp-1"
                              style={{ color: banner.text_color || "#0f172a" }}
                            >
                              {banner.title}
                            </p>
                            {banner.cta_text && (
                              <span
                                className="mt-1 inline-block rounded-full px-2 py-0.5 text-[9px]"
                                style={{
                                  backgroundColor: banner.cta_bg_color || "#1f7a3e",
                                  color: banner.cta_text_color || "#ffffff",
                                }}
                              >
                                {banner.cta_text}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{banner.title}</p>
                          <p className="text-xs text-muted-foreground">{banner.subtitle || "-"}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={banner.is_active ? "default" : "secondary"}>
                          {banner.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {banner.start_at ? new Date(banner.start_at).toLocaleString() : "Anytime"}
                        {" · "}
                        {banner.end_at ? new Date(banner.end_at).toLocaleString() : "No end"}
                      </TableCell>
                      <TableCell>{banner.sort_order || 0}</TableCell>
                      <TableCell className="space-x-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(banner)}>
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(banner.banner_id)}
                          disabled={deleting}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-sm text-muted-foreground">No banners created yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminDashboardLayout>
  );
};

export default AdminBanners;
