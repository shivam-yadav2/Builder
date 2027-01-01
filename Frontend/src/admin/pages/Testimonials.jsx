import FieldLabel from "@admin/components/FieldLabel";
import { useEffect, useState } from "react";
import adminApi, { errorMessage } from "@admin/lib/api";
import { mediaUrl } from "@/lib/media";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Star } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const emptyForm = { name: "", role: "Customer", rating: 5, text: "" };

const Testimonials = () => {
  const [items, setItems] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [avatar, setAvatar] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await adminApi.get("/testimonial/get-all");
      setItems(res.data.data || []);
    } catch {
      toast.error("Failed to fetch testimonials");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setAvatar(null);
    setIsEditing(false);
    setEditingId(null);
  };

  const handleEdit = (item) => {
    setFormData({
      name: item.name || "",
      role: item.role || "Customer",
      rating: item.rating || 5,
      text: item.text || "",
    });
    setAvatar(null);
    setIsEditing(true);
    setEditingId(item._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.text.trim()) {
      toast.error("Name and testimonial text are required");
      return;
    }

    const form = new FormData();
    form.append("name", formData.name);
    form.append("role", formData.role);
    form.append("rating", formData.rating);
    form.append("text", formData.text);
    if (avatar) form.append("avatar", avatar);

    setSubmitting(true);
    try {
      if (isEditing) {
        form.append("id", editingId);
        await adminApi.post("/testimonial/update", form);
        toast.success("Testimonial updated");
      } else {
        await adminApi.post("/testimonial/add", form);
        toast.success("Testimonial added");
      }
      resetForm();
      fetchItems();
    } catch (err) {
      toast.error(errorMessage(err, "Something went wrong"));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    const id = deleteItem._id;
    setDeleteItem(null);
    toast.promise(adminApi.post("/testimonial/delete", { id }), {
      loading: "Deleting...",
      success: () => {
        fetchItems();
        return "Testimonial deleted";
      },
      error: (err) => errorMessage(err, "It was not deleted"),
    });
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Testimonials</h1>
        <p className="text-sm text-gray-600">
          Real client reviews shown on the public homepage — strong trust signal.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isEditing ? <Pencil className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            {isEditing ? "Edit Testimonial" : "Add Testimonial"}
          </CardTitle>
          <p className="text-sm text-gray-600">
            Fields marked <span className="text-red-500">*</span> are required.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <FieldLabel htmlFor="field-name" required hint="Client's full name">
                  Name
                </FieldLabel>
                <Input
                  id="field-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Rahul Sharma"
                />
              </div>
              <div>
                <FieldLabel htmlFor="field-role" hint="Role or city (optional)">
                  Role
                </FieldLabel>
                <Input
                  id="field-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  placeholder="e.g., Home Buyer, Pune"
                />
              </div>
              <div>
                <FieldLabel htmlFor="field-rating" hint="1 to 5 stars">
                  Rating
                </FieldLabel>
                <Input
                  id="field-rating"
                  type="number"
                  name="rating"
                  min={1}
                  max={5}
                  value={formData.rating}
                  onChange={handleChange}
                />
              </div>
              <div>
                <FieldLabel htmlFor="field-files" hint="Optional client photo">
                  Avatar
                </FieldLabel>
                <Input
                  id="field-files"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatar(e.target.files[0])}
                />
              </div>
              <div className="md:col-span-2">
                <FieldLabel htmlFor="field-text" required hint="The review in the client's words">
                  Testimonial
                </FieldLabel>
                <Textarea
                  id="field-text"
                  name="text"
                  rows={4}
                  value={formData.text}
                  onChange={handleChange}
                  placeholder="Write the client's feedback..."
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : isEditing ? (
                  "Update Testimonial"
                ) : (
                  "Add Testimonial"
                )}
              </Button>
              {isEditing && (
                <Button type="button" variant="outline" onClick={resetForm} disabled={submitting}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          All Testimonials ({items.length})
        </h2>
        {items.length === 0 ? (
          <p className="text-gray-600">No testimonials yet. Add your first client review above.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card key={item._id}>
                <CardContent className="space-y-3 pt-6">
                  <p className="text-sm italic text-gray-700">"{item.text}"</p>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      {item.avatar && <AvatarImage src={mediaUrl(item.avatar)} alt="" />}
                      <AvatarFallback>{item.name?.[0] || "C"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-600">{item.role}</p>
                      <div className="flex">
                        {[...Array(item.rating || 0)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(item)}>
                      <Pencil className="mr-1 h-4 w-4" /> Edit
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => setDeleteItem(item)}>
                      <Trash2 className="mr-1 h-4 w-4" /> Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!deleteItem} onOpenChange={(open) => !open && setDeleteItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <p>Delete the testimonial from "{deleteItem?.name}"? This cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteItem(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Testimonials;
