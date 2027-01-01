import { useState } from "react";
import { toast } from "sonner";
import EditorDialog from "@admin/components/EditorDialog";
import Field from "@admin/components/Field";
import PhotoPicker from "@admin/components/PhotoPicker";
import adminApi, { errorMessage } from "@admin/lib/api";
import { appendPhotos } from "@admin/lib/photos";

const asDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

// item: the saved entry to change, or {} to add one.
const ShowcaseEditor = ({ category, item, onClose, onSaved }) => {
  const isConstruction = category === "construction";
  const [values, setValues] = useState({
    name: item.name || "",
    location: item.location || "",
    description: item.description || "",
    sold_price: item.sold_price || "",
    sold_date: asDate(item.sold_date),
    project_type: item.project_type || "",
    area: item.area || "",
    completed_date: asDate(item.completed_date),
  });
  const [photos, setPhotos] = useState(item.images || []);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const field = (name) => ({
    value: values[name],
    error: errors[name],
    onChange: (value) => {
      setValues((now) => ({ ...now, [name]: value }));
      setErrors((now) => ({ ...now, [name]: "" }));
    },
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!photos.length) found.photos = "Add at least one photo";
    if (!isConstruction) {
      if (!values.name.trim()) found.name = "Write a name";
      if (!values.location.trim()) found.location = "Enter the area";
      if (!values.sold_price.trim()) found.sold_price = "Enter the price";
      if (!values.sold_date) found.sold_date = "Choose the date";
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const form = new FormData();
      form.append("category", category);
      form.append("tags", (item.tags || []).join(","));
      if (item._id) form.append("id", item._id);
      Object.entries(values).forEach(([name, value]) => form.append(name, value.trim()));
      await appendPhotos(form, photos);
      const res = await adminApi.post(item._id ? "/gallery/update" : "/gallery/add", form);
      toast.success("Saved");
      onSaved(res.data.data);
    } catch (error) {
      toast.error(errorMessage(error, "It was not saved"));
      setBusy(false);
    }
  };

  return (
    <EditorDialog
      title={
        isConstruction ? "Project details" : item._id ? "Edit sold property" : "Add sold property"
      }
      description={
        isConstruction
          ? "Fill in only what you like. Everything can stay empty."
          : "This appears on the Sold Properties page."
      }
      busy={busy}
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <PhotoPicker
        photos={photos}
        error={errors.photos}
        onChange={(next) => {
          setPhotos(next);
          setErrors((now) => ({ ...now, photos: "" }));
        }}
      />
      <Field
        {...field("name")}
        label={isConstruction ? "Project name" : "Property name"}
        required={!isConstruction}
      />
      <Field {...field("location")} label="Area / city" required={!isConstruction} />
      {isConstruction ? (
        <div className="grid grid-cols-2 gap-4">
          <Field {...field("project_type")} label="Type" placeholder="e.g. House" />
          <Field {...field("area")} label="Size" placeholder="e.g. 2400 sq ft" />
          <Field {...field("completed_date")} label="Completed on" type="date" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <Field {...field("sold_price")} label="Sold for" placeholder="₹85,00,000" required />
          <Field {...field("sold_date")} label="Date" type="date" required />
        </div>
      )}
      <Field {...field("description")} label="Description" rows={3} />
    </EditorDialog>
  );
};

export default ShowcaseEditor;
