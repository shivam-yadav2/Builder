import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import EditorDialog from "@admin/components/EditorDialog";
import Field from "@admin/components/Field";
import PageHeader from "@admin/components/PageHeader";
import SearchPreview from "@admin/components/SearchPreview";
import Segmented from "@admin/components/Segmented";
import adminApi, { errorMessage } from "@admin/lib/api";
import { Button } from "@/components/ui/button";
import { setSite, useSite } from "@/hooks/useSite";
import { API_BASE_URL } from "@/lib/api";
import { shrinkImage } from "@/lib/image";
import { mediaUrl } from "@/lib/media";
import { PAGES } from "@/lib/pages";

const BUSINESS_FIELDS = [
  ["name", "Business name"],
  ["phone", "Phone for calls", { type: "tel" }],
  ["whatsapp", "WhatsApp number", { type: "tel" }],
  ["email", "Email", { type: "email" }],
  ["address", "Address"],
  ["region", "State and country"],
  ["hours", "Opening hours", { placeholder: "e.g. Monday to Saturday, 9 AM to 7 PM" }],
  ["mapLink", "Google Maps link", { inputMode: "url" }],
  ["facebook", "Facebook link", { inputMode: "url" }],
  ["instagram", "Instagram link", { inputMode: "url" }],
  ["youtube", "YouTube link", { inputMode: "url" }],
  ["twitter", "X (Twitter) link", { inputMode: "url" }],
  ["linkedin", "LinkedIn link", { inputMode: "url" }],
];

// Saves one section, then updates the whole app with what the server stored.
const useSave = (onDone) => {
  const [busy, setBusy] = useState(false);
  const save = async (request) => {
    setBusy(true);
    try {
      const res = await request();
      setSite(res.data.data);
      toast.success("Saved. It is live on the website.");
      onDone?.();
    } catch (error) {
      toast.error(errorMessage(error, "It was not saved"));
    } finally {
      setBusy(false);
    }
  };
  return [busy, save];
};

const PageEditor = ({ pageKey, onClose }) => {
  const { seo, pages } = useSite();
  const builtIn = PAGES[pageKey];
  const saved = pages[pageKey] || {};
  const [title, setTitle] = useState(saved.title || builtIn.title);
  const [description, setDescription] = useState(saved.description || builtIn.description);
  const [hidden, setHidden] = useState(Boolean(saved.hidden));
  const [busy, save] = useSave(onClose);

  const length = (text, best) =>
    `${text.length} letters. ${text.length > best ? `Google may cut it after about ${best}.` : `Good length. Keep it under ${best}.`}`;

  return (
    <EditorDialog
      title={`${builtIn.label} on Google`}
      description="What people see when this page comes up in a search."
      busy={busy}
      onClose={onClose}
      onSubmit={(event) => {
        event.preventDefault();
        save(() => adminApi.put(`/site/pages/${pageKey}`, { title, description, hidden }));
      }}
    >
      <SearchPreview
        url={`${seo.siteUrl || window.location.origin}${builtIn.path}`}
        title={title || builtIn.title}
        description={description || builtIn.description}
      />
      <Field
        label="Title"
        value={title}
        onChange={setTitle}
        maxLength={120}
        hint={`${length(title, 60)} Say what you do and where, such as "House construction in Lucknow".`}
      />
      <Field
        label="Description"
        rows={4}
        value={description}
        onChange={setDescription}
        maxLength={320}
        hint={length(description, 155)}
      />
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-gray-800">
        <input
          type="checkbox"
          checked={hidden}
          onChange={(event) => setHidden(event.target.checked)}
          className="size-5 accent-emerald-800"
        />
        Hide this page from Google
      </label>
    </EditorDialog>
  );
};

// Simple list of what is done and what still helps the website rank.
const useChecks = () => {
  const { seo, pages } = useSite();
  const [listings, setListings] = useState(null);

  useEffect(() => {
    adminApi
      .get("/admin/get-all-properties")
      .then((res) => setListings(res.data.data.filter((p) => p.status === "Available")))
      .catch(() => {});
  }, []);

  const count = (test) => listings?.filter(test).length ?? 0;
  const short = count((p) => (p.description || "").trim().length < 80);
  const fewPhotos = count((p) => (p.images || []).length < 3);
  const hiddenPages = Object.entries(pages).filter(([, page]) => page?.hidden).length;

  return [
    {
      ok: Boolean(seo.siteUrl),
      good: "Website address is set",
      bad: "Set your website address below, so Google gets your page list",
    },
    {
      ok: Boolean(seo.shareImage),
      good: "Photo for WhatsApp and Facebook links is set",
      bad: "Add a photo for shared links below",
    },
    {
      ok: !hiddenPages,
      good: "No page is hidden",
      bad: `${hiddenPages} page(s) hidden from Google`,
    },
    ...(listings
      ? [
          {
            ok: !short,
            good: "Every property has a good description",
            bad: `${short} properties need a longer description`,
            to: "/dashboard/all_property",
          },
          {
            ok: !fewPhotos,
            good: "Every property has 3 or more photos",
            bad: `${fewPhotos} properties have fewer than 3 photos`,
            to: "/dashboard/all_property",
          },
        ]
      : []),
  ];
};

const GoogleTab = () => {
  const { seo, pages } = useSite();
  const checks = useChecks();
  const [editing, setEditing] = useState("");
  const [siteUrl, setSiteUrl] = useState(seo.siteUrl || window.location.origin);
  const [image, setImage] = useState(null);
  const [busy, save] = useSave(() => setImage(null));

  const saveSettings = (event) => {
    event.preventDefault();
    save(async () => {
      const form = new FormData();
      form.append("siteUrl", siteUrl.trim());
      if (image) form.append("shareImage", await shrinkImage(image));
      return adminApi.post("/site/seo", form);
    });
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold">
          Google checklist: {checks.filter(({ ok }) => ok).length} of {checks.length} done
        </h2>
        <ul className="mt-2">
          {checks.map(({ ok, good, bad, to }) => (
            <li key={good} className="flex min-h-11 items-center gap-3">
              {ok ? (
                <CheckCircle2 className="size-5 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="size-5 shrink-0 text-amber-700" />
              )}
              {!ok && to ? (
                <Link to={to} className="font-medium underline">
                  {bad}
                </Link>
              ) : (
                <span>{ok ? good : bad}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="overflow-hidden rounded-2xl border bg-white">
        <h2 className="p-4 pb-2 text-lg font-semibold sm:px-6 sm:pt-6">Pages</h2>
        <ul className="divide-y">
          {Object.entries(PAGES).map(([key, page]) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => setEditing(key)}
                className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left hover:bg-gray-50 sm:px-6"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-gray-900">
                    {page.label}
                    {pages[key]?.hidden && (
                      <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-950">
                        Hidden
                      </span>
                    )}
                  </span>
                  <span className="block truncate text-sm text-gray-600">
                    {pages[key]?.title || page.title}
                  </span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-gray-600" />
              </button>
            </li>
          ))}
        </ul>
        <p className="border-t p-4 text-sm text-gray-700 sm:px-6">
          Each property has its own Google title and description, written for you. Change them in
          Properties, then Edit.
        </p>
      </section>

      <form onSubmit={saveSettings} className="space-y-4 rounded-2xl border bg-white p-4 sm:p-6">
        <h2 className="text-lg font-semibold">Website address and share photo</h2>
        <Field
          label="Website address"
          value={siteUrl}
          onChange={setSiteUrl}
          inputMode="url"
          hint="Your main address, such as https://www.example.com"
        />
        <div>
          <label htmlFor="share-image" className="mb-1 block text-sm font-semibold text-gray-800">
            Photo for shared links
          </label>
          {seo.shareImage && !image && (
            <img
              src={mediaUrl(seo.shareImage)}
              alt="Current share"
              className="mb-2 aspect-[1.91] w-full max-w-sm rounded-xl object-cover"
            />
          )}
          <input
            id="share-image"
            type="file"
            onChange={(event) => setImage(event.target.files[0] || null)}
            className="block w-full rounded-xl border-2 border-gray-300 p-2 text-sm file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-gray-200 file:px-4"
          />
        </div>
        <Button
          type="submit"
          disabled={busy}
          className="min-h-12 w-full bg-emerald-800 hover:bg-emerald-900 sm:w-auto sm:px-10"
        >
          {busy ? "Saving..." : "Save"}
        </Button>
        {seo.siteUrl && (
          <p className="break-words text-sm text-gray-700">
            Your page list for Google Search Console:{" "}
            <a
              href={`${API_BASE_URL}/sitemap.xml`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-800 underline"
            >
              {API_BASE_URL}/sitemap.xml
            </a>
          </p>
        )}
      </form>

      {editing && <PageEditor pageKey={editing} onClose={() => setEditing("")} />}
    </div>
  );
};

const BusinessTab = () => {
  const { business } = useSite();
  const [values, setValues] = useState(business);
  const [busy, save] = useSave();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save(() => adminApi.put("/site/business", values));
      }}
      className="space-y-4 rounded-2xl border bg-white p-4 sm:p-6"
    >
      <p className="text-gray-700">
        Used everywhere on the website and by Google. An empty box is not shown.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {BUSINESS_FIELDS.map(([name, label, extra]) => (
          <Field
            key={name}
            label={label}
            value={values[name] || ""}
            onChange={(value) => setValues((now) => ({ ...now, [name]: value }))}
            {...extra}
          />
        ))}
      </div>
      <Button
        type="submit"
        disabled={busy}
        className="min-h-12 w-full bg-emerald-800 hover:bg-emerald-900 sm:w-auto sm:px-10"
      >
        {busy ? "Saving..." : "Save"}
      </Button>
    </form>
  );
};

const Website = () => {
  const [tab, setTab] = useState("google");
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="Google & Website" />
      <Segmented
        label="Section"
        value={tab}
        onChange={setTab}
        options={[
          ["google", "Google"],
          ["business", "Phone & address"],
        ]}
      />
      {tab === "google" ? <GoogleTab /> : <BusinessTab />}
    </div>
  );
};

export default Website;
