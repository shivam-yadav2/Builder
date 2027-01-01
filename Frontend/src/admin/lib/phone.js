export const whatsappLink = (phone) =>
  `https://wa.me/91${String(phone ?? "")
    .replace(/\D/g, "")
    .slice(-10)}`;
