import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useGetAboutSettingsQuery,
  useUpdateAboutImagesMutation,
  useUpdateAboutContentMutation,
} from "@/store/api/aboutApi";

const emptyFiles = {
  hero_image: null,
  mission_image: null,
  team_image: null,
};

const defaultValues = [
  {
    title: "Sustainability",
    description: "We promote eco-friendly farming practices and sustainable agriculture for a greener future.",
  },
  {
    title: "Community",
    description: "Building strong connections between farmers and consumers, creating a thriving agricultural community.",
  },
  {
    title: "Innovation",
    description: "Leveraging AI and technology to provide smart farming solutions and better market access.",
  },
  {
    title: "Trust",
    description: "Ensuring quality, transparency, and fair pricing in every transaction on our platform.",
  },
];

const defaultContent = {
  hero_title: "Empowering Farmers,",
  hero_highlight: "Connecting Communities",
  hero_subtitle:
    "Kheti is a revolutionary agricultural platform that bridges the gap between farmers and consumers. We leverage cutting-edge AI technology to provide smart farming solutions, fair market access, and sustainable agricultural practices.",
  mission_title: "Our Mission",
  mission_paragraphs:
    "At Kheti, we believe every farmer deserves access to modern technology and fair markets. Our mission is to transform Nepali agriculture by providing farmers with AI-powered insights, direct market access, and sustainable farming practices.\n\nWe are committed to eliminating middlemen, ensuring farmers receive fair prices for their produce, and providing consumers with fresh, quality products directly from the source.",
  mission_highlight: "40% Higher Farmer Income",
  values: defaultValues,
  team: [
    {
      name: "Nikesh Shah",
      role: "Founder & CEO",
      image_url: "",
      imageFile: null,
    },
  ],
  contact_title: "Get In Touch",
  contact_subtitle:
    "Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.",
  contact_office: "Itahari, Sunsari\nProvince 1, Nepal",
  contact_phone_primary: "+977 025-123456",
  contact_phone_secondary: "+977 9876543210",
  contact_email_primary: "support@kheti.com",
  contact_email_secondary: "info@kheti.com",
};

const AdminAboutMedia = () => {
  const { data: aboutSettings, isLoading } = useGetAboutSettingsQuery();
  const [updateAboutImages, { isLoading: saving }] =
    useUpdateAboutImagesMutation();
  const [updateAboutContent, { isLoading: savingContent }] =
    useUpdateAboutContentMutation();
  const [files, setFiles] = useState(emptyFiles);
  const [content, setContent] = useState(defaultContent);
  const [savingMemberIndex, setSavingMemberIndex] = useState(null);

  const previews = useMemo(() => {
    return {
      hero:
        files.hero_image
          ? URL.createObjectURL(files.hero_image)
          : aboutSettings?.hero_image_url || "/new.png",
      mission:
        files.mission_image
          ? URL.createObjectURL(files.mission_image)
          : aboutSettings?.mission_image_url || "/dhanropai.png",
      team:
        files.team_image
          ? URL.createObjectURL(files.team_image)
          : aboutSettings?.team_image_url || "/img.png",
    };
  }, [files, aboutSettings]);

  const handleFileChange = (key) => (event) => {
    const file = event.target.files?.[0] || null;
    setFiles((prev) => ({ ...prev, [key]: file }));
  };

  useEffect(() => {
    if (!aboutSettings) return;
    const valuesFromApi = Array.isArray(aboutSettings.values_json)
      ? aboutSettings.values_json
      : defaultValues;
    const teamFromApi = Array.isArray(aboutSettings.team_json)
      ? aboutSettings.team_json
      : defaultContent.team;

    setContent({
      hero_title: aboutSettings.hero_title || defaultContent.hero_title,
      hero_highlight: aboutSettings.hero_highlight || defaultContent.hero_highlight,
      hero_subtitle: aboutSettings.hero_subtitle || defaultContent.hero_subtitle,
      mission_title: aboutSettings.mission_title || defaultContent.mission_title,
      mission_paragraphs:
        (aboutSettings.mission_paragraphs || []).join("\n\n") ||
        defaultContent.mission_paragraphs,
      mission_highlight:
        aboutSettings.mission_highlight || defaultContent.mission_highlight,
      values: valuesFromApi.map((item, index) => ({
        title: item?.title || defaultValues[index]?.title || "",
        description: item?.description || defaultValues[index]?.description || "",
      })),
      team: teamFromApi.map((member, index) => ({
        name: member?.name || defaultContent.team[index]?.name || "",
        role: member?.role || defaultContent.team[index]?.role || "",
        image_url: member?.image_url || "",
        imageFile: null,
      })),
      contact_title: aboutSettings.contact_title || defaultContent.contact_title,
      contact_subtitle:
        aboutSettings.contact_subtitle || defaultContent.contact_subtitle,
      contact_office: aboutSettings.contact_office || defaultContent.contact_office,
      contact_phone_primary:
        aboutSettings.contact_phone_primary || defaultContent.contact_phone_primary,
      contact_phone_secondary:
        aboutSettings.contact_phone_secondary || defaultContent.contact_phone_secondary,
      contact_email_primary:
        aboutSettings.contact_email_primary || defaultContent.contact_email_primary,
      contact_email_secondary:
        aboutSettings.contact_email_secondary || defaultContent.contact_email_secondary,
    });
  }, [aboutSettings]);

  // eslint-disable-next-line no-unused-vars
  const handleSave = async () => {
    const payload = new FormData();
    if (files.hero_image) payload.append("hero_image", files.hero_image);
    if (files.mission_image) payload.append("mission_image", files.mission_image);
    if (files.team_image) payload.append("team_image", files.team_image);

    if (![...payload.keys()].length) {
      toast.error("Select at least one image to upload");
      return;
    }

    try {
      await updateAboutImages(payload).unwrap();
      toast.success("About images updated");
      setFiles(emptyFiles);
    } catch (error) {
      toast.error(error?.data?.error || "Failed to update images");
    }
  };

  const handleSaveImage = async (key) => {
    const payload = new FormData();
    if (files[key]) {
      payload.append(key, files[key]);
    }

    if (![...payload.keys()].length) {
      toast.error("Select an image to upload");
      return;
    }

    try {
      await updateAboutImages(payload).unwrap();
      toast.success("Image updated");
      setFiles((prev) => ({ ...prev, [key]: null }));
    } catch (error) {
      toast.error(error?.data?.error || "Failed to update image");
    }
  };

  const handleSaveContent = async () => {
    const payload = new FormData();
    payload.append("hero_title", content.hero_title);
    payload.append("hero_highlight", content.hero_highlight);
    payload.append("hero_subtitle", content.hero_subtitle);
    payload.append("mission_title", content.mission_title);
    payload.append("mission_highlight", content.mission_highlight);
    payload.append("mission_paragraphs", content.mission_paragraphs);
    payload.append("values_json", JSON.stringify(content.values));
    payload.append(
      "team_json",
      JSON.stringify(
        content.team.map(({ name, role, image_url }) => ({
          name,
          role,
          image_url,
        }))
      )
    );
    payload.append("contact_title", content.contact_title);
    payload.append("contact_subtitle", content.contact_subtitle);
    payload.append("contact_office", content.contact_office);
    payload.append("contact_phone_primary", content.contact_phone_primary);
    payload.append("contact_phone_secondary", content.contact_phone_secondary);
    payload.append("contact_email_primary", content.contact_email_primary);
    payload.append("contact_email_secondary", content.contact_email_secondary);

    content.team.forEach((member, index) => {
      if (member.imageFile) {
        payload.append(`team_image_${index}`, member.imageFile);
      }
    });

    try {
      await updateAboutContent(payload).unwrap();
      toast.success("About content updated");
    } catch (error) {
      toast.error(error?.data?.error || "Failed to update content");
    }
  };

  const handleSaveMember = async (index) => {
    const payload = new FormData();
    payload.append(
      "team_json",
      JSON.stringify(
        content.team.map(({ name, role, image_url }) => ({
          name,
          role,
          image_url,
        }))
      )
    );

    const member = content.team[index];
    if (member?.imageFile) {
      payload.append(`team_image_${index}`, member.imageFile);
    }

    try {
      setSavingMemberIndex(index);
      await updateAboutContent(payload).unwrap();
      toast.success("Team member updated");
      setContent((prev) => {
        const nextTeam = [...prev.team];
        if (nextTeam[index]) {
          nextTeam[index] = {
            ...nextTeam[index],
            imageFile: null,
          };
        }
        return { ...prev, team: nextTeam };
      });
    } catch (error) {
      toast.error(error?.data?.error || "Failed to update team member");
    } finally {
      setSavingMemberIndex(null);
    }
  };

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">About Page Content</h1>
          <p className="text-sm text-muted-foreground">
            Update the About page text and images from one place.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hero Content</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="hero_title">Hero title</Label>
              <Input
                id="hero_title"
                value={content.hero_title}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, hero_title: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hero_highlight">Hero highlight</Label>
              <Input
                id="hero_highlight"
                value={content.hero_highlight}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, hero_highlight: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hero_subtitle">Hero subtitle</Label>
              <Textarea
                id="hero_subtitle"
                value={content.hero_subtitle}
                rows={3}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, hero_subtitle: event.target.value }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mission Content</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="mission_title">Mission title</Label>
              <Input
                id="mission_title"
                value={content.mission_title}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, mission_title: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="mission_paragraphs">Mission paragraphs (one per line)</Label>
              <Textarea
                id="mission_paragraphs"
                value={content.mission_paragraphs}
                rows={4}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, mission_paragraphs: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="mission_highlight">Mission highlight</Label>
              <Input
                id="mission_highlight"
                value={content.mission_highlight}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, mission_highlight: event.target.value }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Values</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {content.values.map((value, index) => (
              <div key={`value-${index}`} className="grid gap-3 rounded-xl border border-border/60 p-4">
                <div className="grid gap-2">
                  <Label htmlFor={`value-title-${index}`}>Title</Label>
                  <Input
                    id={`value-title-${index}`}
                    value={value.title}
                    onChange={(event) => {
                      const nextValues = [...content.values];
                      nextValues[index] = {
                        ...nextValues[index],
                        title: event.target.value,
                      };
                      setContent((prev) => ({ ...prev, values: nextValues }));
                    }}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={`value-desc-${index}`}>Description</Label>
                  <Input
                    id={`value-desc-${index}`}
                    value={value.description}
                    onChange={(event) => {
                      const nextValues = [...content.values];
                      nextValues[index] = {
                        ...nextValues[index],
                        description: event.target.value,
                      };
                      setContent((prev) => ({ ...prev, values: nextValues }));
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {content.team.map((member, index) => {
              const previewUrl = member.imageFile
                ? URL.createObjectURL(member.imageFile)
                : member.image_url || aboutSettings?.team_image_url || "/img.png";

              return (
                <div
                  key={`team-${index}`}
                  className="grid gap-3 rounded-xl border border-border/60 p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 overflow-hidden rounded-full bg-muted/40">
                      <img
                        src={previewUrl}
                        alt={`Team member ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="grid gap-2 flex-1">
                      <Label htmlFor={`team-image-${index}`}>Photo</Label>
                      <Input
                        id={`team-image-${index}`}
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null;
                          const nextTeam = [...content.team];
                          nextTeam[index] = {
                            ...nextTeam[index],
                            imageFile: file,
                          };
                          setContent((prev) => ({ ...prev, team: nextTeam }));
                        }}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`team-name-${index}`}>Name</Label>
                    <Input
                      id={`team-name-${index}`}
                      value={member.name}
                      onChange={(event) => {
                        const nextTeam = [...content.team];
                        nextTeam[index] = {
                          ...nextTeam[index],
                          name: event.target.value,
                        };
                        setContent((prev) => ({ ...prev, team: nextTeam }));
                      }}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={`team-role-${index}`}>Role</Label>
                    <Input
                      id={`team-role-${index}`}
                      value={member.role}
                      onChange={(event) => {
                        const nextTeam = [...content.team];
                        nextTeam[index] = {
                          ...nextTeam[index],
                          role: event.target.value,
                        };
                        setContent((prev) => ({ ...prev, team: nextTeam }));
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      onClick={() => handleSaveMember(index)}
                      disabled={savingContent || savingMemberIndex === index || isLoading}
                    >
                      {savingMemberIndex === index ? "Saving..." : "Save Member"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const nextTeam = content.team.filter((_, i) => i !== index);
                        setContent((prev) => ({
                          ...prev,
                          team: nextTeam.length ? nextTeam : prev.team,
                        }));
                      }}
                      disabled={content.team.length === 1}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              );
            })}
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setContent((prev) => ({
                  ...prev,
                  team: [
                    ...prev.team,
                    { name: "", role: "", image_url: "", imageFile: null },
                  ],
                }))
              }
            >
              Add team member
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Section</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="contact_title">Section title</Label>
              <Input
                id="contact_title"
                value={content.contact_title}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, contact_title: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact_subtitle">Section subtitle</Label>
              <Textarea
                id="contact_subtitle"
                value={content.contact_subtitle}
                rows={3}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, contact_subtitle: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact_office">Office address (line breaks allowed)</Label>
              <Textarea
                id="contact_office"
                value={content.contact_office}
                rows={3}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, contact_office: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact_phone_primary">Primary phone</Label>
              <Input
                id="contact_phone_primary"
                value={content.contact_phone_primary}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, contact_phone_primary: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact_phone_secondary">Secondary phone</Label>
              <Input
                id="contact_phone_secondary"
                value={content.contact_phone_secondary}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, contact_phone_secondary: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact_email_primary">Primary email</Label>
              <Input
                id="contact_email_primary"
                value={content.contact_email_primary}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, contact_email_primary: event.target.value }))
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact_email_secondary">Secondary email</Label>
              <Input
                id="contact_email_secondary"
                value={content.contact_email_secondary}
                onChange={(event) =>
                  setContent((prev) => ({ ...prev, contact_email_secondary: event.target.value }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Hero Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-48 rounded-xl bg-muted/40 flex items-center justify-center overflow-hidden">
                <img
                  src={previews.hero}
                  alt="Hero preview"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="hero_image">Upload new hero image</Label>
                <Input
                  id="hero_image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange("hero_image")}
                  disabled={isLoading}
                />
              </div>
              <div className="flex items-center justify-end">
                <Button
                  onClick={() => handleSaveImage("hero_image")}
                  disabled={saving || isLoading}
                >
                  {saving ? "Saving..." : "Save Hero Image"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mission Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-48 rounded-xl bg-muted/40 flex items-center justify-center overflow-hidden">
                <img
                  src={previews.mission}
                  alt="Mission preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="mission_image">Upload new mission image</Label>
                <Input
                  id="mission_image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange("mission_image")}
                  disabled={isLoading}
                />
              </div>
              <div className="flex items-center justify-end">
                <Button
                  onClick={() => handleSaveImage("mission_image")}
                  disabled={saving || isLoading}
                >
                  {saving ? "Saving..." : "Save Mission Image"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Team Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-48 rounded-xl bg-muted/40 flex items-center justify-center overflow-hidden">
                <img
                  src={previews.team}
                  alt="Team preview"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="team_image">Upload new team image</Label>
                <Input
                  id="team_image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange("team_image")}
                  disabled={isLoading}
                />
              </div>
              <div className="flex items-center justify-end">
                <Button
                  onClick={() => handleSaveImage("team_image")}
                  disabled={saving || isLoading}
                >
                  {saving ? "Saving..." : "Save Team Image"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            variant="outline"
            onClick={handleSaveContent}
            disabled={savingContent || isLoading}
          >
            {savingContent ? "Saving content..." : "Save Content"}
          </Button>
        </div>
      </div>
    </AdminDashboardLayout>
  );
};

export default AdminAboutMedia;
