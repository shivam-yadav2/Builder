import assert from "node:assert/strict";
import test from "node:test";
import { toCsv } from "../src/admin/lib/csv.js";
import { matchesFilters, readFilters } from "../src/lib/filters.js";
import { autoListingSeo } from "../src/lib/listingSeo.js";
import { formatINR, getPrice } from "../src/lib/price.js";
import { toPayload, validateFields } from "../src/lib/validate.js";

const home = {
  type: "Home",
  propertyType: "sale",
  unitPrice: 5000000,
  landArea: 1000,
  city: "Lucknow",
  location: "Gomti Nagar",
};
const land = { ...home, type: "Land", unitPrice: 1500, landArea: 2000 };

test("a home costs its full price, and land costs its rate times its area", () => {
  assert.equal(getPrice(home).total, 5000000);
  assert.deepEqual(getPrice(land), { total: 3000000, perSqft: 1500 });
});

test("prices are written the Indian way", () => {
  assert.equal(formatINR(12500000), "₹1.25 Cr");
  assert.equal(formatINR(8500000), "₹85 Lakh");
  assert.equal(formatINR(45000), "₹45,000");
  assert.equal(formatINR(0), "Price on request");
});

test("a listing must match every filter", () => {
  const match = (listing, search) => matchesFilters(listing, readFilters(search));
  assert.ok(match(home, ""));
  assert.ok(match(home, "?intent=buy&type=home&location=lucknow&budget=5000000&area=1100"));
  assert.ok(!match(home, "?intent=buy&budget=4999999"));
  assert.ok(!match(home, "?intent=buy&location=delhi"));
  assert.ok(!match(home, "?intent=buy&type=land"));
  assert.ok(!match(home, "?intent=buy&area=2000"));
  assert.ok(!match(home, "?intent=rent"));
  assert.ok(!match({ ...home, propertyType: "rent" }, "?intent=buy"));
  // Land is compared by its total price, not its price per sq ft.
  assert.ok(!match(land, "?intent=buy&budget=2000000"));
});

test("forms report every empty or wrong field", () => {
  const fields = [
    { name: "name", label: "Name" },
    { name: "phone", label: "Phone", kind: "phone" },
    { name: "email", label: "Email", kind: "email" },
    { name: "budget", label: "Budget", kind: "number" },
  ];
  assert.deepEqual(Object.keys(validateFields(fields, {})), ["name", "phone", "email", "budget"]);
  const good = { name: " Asha ", phone: "+91 98765-43210", email: "a@b.co", budget: "50" };
  assert.deepEqual(validateFields(fields, good), {});
  assert.deepEqual(toPayload(fields, good), {
    name: "Asha",
    phone: "+919876543210",
    email: "a@b.co",
    budget: 50,
  });
});

test("CSV cells cannot run as spreadsheet formulas", () => {
  assert.equal(toCsv(["Name"], [["=1+1"], ['say "hi"']]), '"Name"\n"\'=1+1"\n"say ""hi"""');
});

test("every listing gets a Google title and description by itself", () => {
  const seo = autoListingSeo({ ...home, title: "Villa", bedrooms: 3 });
  assert.equal(seo.title, "Villa in Gomti Nagar, Lucknow");
  assert.equal(
    seo.description,
    "Villa for sale in Gomti Nagar, Lucknow. 3 bedrooms, 1000 sq ft, ₹50 Lakh."
  );
});
