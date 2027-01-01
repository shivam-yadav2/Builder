import { shrinkImage } from "@/lib/image";

// Adds photos to a form in the order the admin arranged them. "new:0" tells the
// server where the first uploaded file belongs among the saved ones.
export const appendPhotos = async (form, photos) => {
  const order = [];
  let added = 0;
  for (const photo of photos) {
    if (photo instanceof File) {
      form.append("images", await shrinkImage(photo));
      order.push(`new:${added}`);
      added += 1;
    } else {
      order.push(photo);
    }
  }
  form.append("keepImages", JSON.stringify(order));
};
