// Runs against a throwaway database. Set TEST_MONGO_URI to choose it:
//   TEST_MONGO_URI=mongodb://127.0.0.1:27017/builder_test npm test
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { after, before, beforeEach, describe, test } = require("node:test");

process.env.ACCESS_TOKEN_SECRET = "test-access";
process.env.REFRESH_TOKEN_SECRET = "test-refresh";
process.env.NODE_ENV = "test";
process.env.TRUST_PROXY = "1";
process.env.CORS_ORIGINS = "https://extra.example";

const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../src/app.js");
const Admin = require("../src/models/auth.model.js");
const Enquiry = require("../src/models/enquiry.model.js");
const Gallery = require("../src/models/gallery.model.js");
const Home = require("../src/models/home.model.js");
const SellFilter = require("../src/models/sellfilter.model.js");

const URI = process.env.TEST_MONGO_URI;
const ORIGIN = "http://localhost:5173";
const ADMIN = { email: "admin@example.com", password: "correct horse" };
const UPLOADS = path.join(__dirname, "../public/temp");
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);
const HOME = {
  title: "Villa",
  location: "Gomti Nagar",
  fullAddress: "12 Main Road",
  pincode: "226010",
  state: "UP",
  city: "Lucknow",
  locality: "Vibhuti Khand",
  landArea: 1000,
  unitPrice: 5000000,
  propertyType: "sale",
  rooms: 4,
  bedrooms: 3,
  kitchen: 1,
  bathrooms: 2,
  floor: 2,
  buildYear: 2020,
};

// Each call uses its own address, so tests do not trip each other's rate limit.
let visitor = 0;
const nextIp = () => `10.0.${Math.floor(++visitor / 250)}.${visitor % 250}`;
const api = (method, url) =>
  request(app)
    [method](`/api/v1${url}`)
    .set("Origin", ORIGIN)
    .set("X-Forwarded-For", nextIp());

const login = async () => {
  const res = await api("post", "/admin/login").send(ADMIN).expect(200);
  return res.headers["set-cookie"]
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
};
const uploads = () => fs.readdirSync(UPLOADS).length;
const addHome = (cookie, fields = HOME) => {
  const req = api("post", "/home/add-home").set("Cookie", cookie);
  Object.entries(fields).forEach(([key, value]) =>
    req.field(key, String(value))
  );
  return req;
};

describe("API", { skip: !URI && "TEST_MONGO_URI is not set" }, () => {
  const existing = new Set(fs.readdirSync(UPLOADS));

  before(() => mongoose.connect(URI));
  beforeEach(async () => {
    await Promise.all(
      Object.values(mongoose.models).map((model) => model.deleteMany({}))
    );
    await Admin.create(ADMIN);
  });
  after(async () => {
    for (const file of fs.readdirSync(UPLOADS)) {
      if (!existing.has(file)) fs.unlinkSync(path.join(UPLOADS, file));
    }
    await mongoose.disconnect();
  });

  test("admin routes reject visitors", async () => {
    const id = new mongoose.Types.ObjectId();
    const routes = [
      ["get", "/admin/me"],
      ["get", "/admin/get-all-properties"],
      ["post", "/admin/mark-sold"],
      ["get", "/enquiry/get-enquiry"],
      ["post", "/enquiry/update-status"],
      ["post", "/enquiry/delete-enquiry"],
      ...["constructionFilter", "rentFilter", "sellFilter"].flatMap((name) => [
        ["get", `/${name}/getAll`],
        ["patch", `/${name}/updateStatus/${id}`],
        ["delete", `/${name}/delete/${id}`],
      ]),
      ...["home/add-home", "home/update-home", "home/delete-home"].map(
        (url) => ["post", `/${url}`]
      ),
      ...["land/add-land", "land/update-land", "land/delete-land"].map(
        (url) => ["post", `/${url}`]
      ),
      ...["add", "update", "delete"].map((name) => [
        "post",
        `/gallery/${name}`,
      ]),
      ...["add", "update", "delete"].map((name) => [
        "post",
        `/testimonial/${name}`,
      ]),
    ];
    for (const [method, url] of routes) {
      const res = await api(method, url);
      assert.equal(res.status, 401, `${method} ${url} returned ${res.status}`);
    }
  });

  test("login hides which part was wrong and refuses database operators", async () => {
    const wrong = await api("post", "/admin/login")
      .send({ ...ADMIN, password: "no" })
      .expect(401);
    const unknown = await api("post", "/admin/login")
      .send({ email: "x@example.com", password: "no" })
      .expect(401);
    assert.equal(wrong.body.message, unknown.body.message);
    assert.equal(wrong.body.stack, undefined);
    await api("post", "/admin/login")
      .send({ email: { $gt: "" }, password: "a" })
      .expect(400);
  });

  test("login cookies are hidden from scripts, and tokens are not in the body", async () => {
    const res = await api("post", "/admin/login").send(ADMIN).expect(200);
    for (const cookie of res.headers["set-cookie"])
      assert.match(cookie, /HttpOnly/);
    assert.doesNotMatch(JSON.stringify(res.body), /token/i);
  });

  test("repeated wrong passwords are blocked", async () => {
    const ip = nextIp();
    const attempt = () =>
      request(app)
        .post("/api/v1/admin/login")
        .set("X-Forwarded-For", ip)
        .send({ ...ADMIN, password: "no" });
    for (let i = 0; i < 10; i++) await attempt().expect(401);
    await attempt().expect(429);
  });

  test("a session can be renewed, and logging out ends it everywhere", async () => {
    const cookie = await login();
    await api("get", "/admin/me").set("Cookie", cookie).expect(200);
    await api("post", "/admin/refresh-token").set("Cookie", cookie).expect(200);
    await api("post", "/admin/logout").set("Cookie", cookie).expect(200);
    await api("get", "/admin/me").set("Cookie", cookie).expect(401);
    await api("post", "/admin/refresh-token").set("Cookie", cookie).expect(401);
  });

  test("other websites cannot use an admin's login", async () => {
    const cookie = await login();
    await request(app)
      .post("/api/v1/enquiry/delete-enquiry")
      .set("Cookie", cookie)
      .set("Origin", "https://evil.example")
      .expect(403);
    const res = await request(app)
      .get("/")
      .set("Origin", "https://evil.example")
      .expect(200);
    assert.equal(res.headers["access-control-allow-origin"], undefined);
  });

  test("CORS_ORIGINS adds allowed websites", async () => {
    const res = await request(app)
      .get("/")
      .set("Origin", "https://extra.example")
      .expect(200);
    assert.equal(
      res.headers["access-control-allow-origin"],
      "https://extra.example"
    );
  });

  test("an enquiry keeps its budget and accepts a phone number with spaces", async () => {
    await api("post", "/enquiry/add-enquiry")
      .send({
        name: "Asha",
        phone: "+91 98765 43210",
        email: "a@b.co",
        budget: "50",
        message: "Hi",
      })
      .expect(201);
    const saved = await Enquiry.findOne();
    assert.equal(saved.phone, "+919876543210");
    assert.equal(saved.budget, 50);
    await api("post", "/enquiry/add-enquiry")
      .send({ name: "A", phone: "abc" })
      .expect(400);
  });

  test("bots that fill in the hidden field are ignored", async () => {
    await api("post", "/enquiry/add-enquiry")
      .send({ name: "Bot", phone: "9876543210", website: "spam" })
      .expect(201);
    assert.equal(await Enquiry.countDocuments(), 0);
  });

  test("lead status changes are saved", async () => {
    const lead = {
      type: "home",
      location: "LKO",
      area: 1,
      budget: 1,
      name: "A",
      number: "98765 43210",
    };
    await api("post", "/sellFilter/add")
      .send({ ...lead, status: "converted" })
      .expect(201);
    const saved = await SellFilter.findOne();
    assert.equal(saved.status, "new");

    const cookie = await login();
    const url = `/sellFilter/updateStatus/${saved._id}`;
    await api("patch", url)
      .set("Cookie", cookie)
      .send({ status: "interested" })
      .expect(200);
    assert.equal((await SellFilter.findOne()).status, "interested");
    await api("patch", url)
      .set("Cookie", cookie)
      .send({ status: "nonsense" })
      .expect(400);
  });

  test("blank leads are refused", async () => {
    for (const name of ["sellFilter", "rentFilter", "constructionFilter"]) {
      await api("post", `/${name}/add`).send({}).expect(400);
    }
  });

  test("uploads need a login, a real image, and leave nothing behind on failure", async () => {
    const start = uploads();
    await api("post", "/gallery/add")
      .attach("images", PNG, "a.png")
      .expect(401);
    const cookie = await login();
    const fakeTypes = [
      { filename: "x.html", contentType: "text/html" },
      { filename: "x.png", contentType: "image/png" },
    ];
    for (const options of fakeTypes) {
      await addHome(cookie)
        .attach("images", Buffer.from("<h1>hello there</h1>"), options)
        .expect(400);
    }
    await addHome(cookie, { ...HOME, title: "" })
      .attach("images", PNG, "a.png")
      .expect(400);
    assert.equal(uploads(), start);
  });

  test("a home can be added, edited and sold once", async () => {
    const cookie = await login();
    const added = await addHome(cookie, {
      ...HOME,
      isDelete: true,
      nearby: '["School","Mall"]',
    })
      .attach("images", PNG, "a.png")
      .expect(201);
    const { _id: id, images } = added.body.data;
    assert.equal(added.body.data.totalPrice, 5000000);
    assert.equal(added.body.data.isDelete, false);
    assert.deepEqual([...added.body.data.nearby], ["School", "Mall"]);

    await api("post", "/home/update-home")
      .set("Cookie", cookie)
      .field("id", id)
      .field("unitPrice", "6000000")
      .field("propertyType", "buy")
      .field("keepImages", JSON.stringify([...images, "../../.env"]))
      .expect(200);
    const edited = await Home.findById(id);
    assert.equal(edited.totalPrice, 6000000);
    assert.equal(edited.propertyType, "sale");
    assert.deepEqual([...edited.images], images);

    await api("post", "/home/update-home")
      .set("Cookie", cookie)
      .send({ id, isFeatured: true })
      .expect(200);
    assert.equal((await Home.findById(id)).isFeatured, true);

    const sale = {
      id,
      type: "Home",
      sold_price: "₹60,00,000",
      sold_date: "2026-12-01",
    };
    await api("post", "/admin/mark-sold")
      .set("Cookie", cookie)
      .send(sale)
      .expect(200);
    await api("post", "/admin/mark-sold")
      .set("Cookie", cookie)
      .send(sale)
      .expect(409);
    assert.equal(await Gallery.countDocuments(), 1);

    await api("post", "/home/delete-home")
      .set("Cookie", cookie)
      .send({ id })
      .expect(200);
    await api("post", "/home/home-detail").send({ id }).expect(404);
  });

  test("construction photos need no details, and sold properties still do", async () => {
    const cookie = await login();
    const post = (url, fields) => {
      const req = api("post", url).set("Cookie", cookie);
      Object.entries(fields).forEach(([key, value]) => req.field(key, value));
      return req;
    };
    const added = await post("/gallery/add", { category: "construction" })
      .attach("images", PNG, "a.png")
      .expect(201);
    const id = added.body.data._id;
    await post("/gallery/add", { category: "sold" })
      .attach("images", PNG, "a.png")
      .expect(400);

    await post("/gallery/update", { id, name: "New House" }).expect(200);
    await post("/gallery/update", { id, name: "" }).expect(200);
    const list = await api(
      "get",
      "/gallery/get-all?category=construction"
    ).expect(200);
    assert.equal(list.body.data.length, 1);
  });

  test("a listing needs only the basics, and a new photo can be the cover", async () => {
    const cookie = await login();
    const basics = {
      title: "Plot",
      location: "Aliganj",
      city: "Lucknow",
      landArea: 900,
      unitPrice: 2000,
    };
    const add = api("post", "/land/add-land").set("Cookie", cookie);
    Object.entries(basics).forEach(([key, value]) =>
      add.field(key, String(value))
    );
    const { body } = await add.attach("images", PNG, "a.png").expect(201);
    const old = body.data.images[0];
    const edited = await api("post", "/land/update-land")
      .set("Cookie", cookie)
      .field("id", body.data._id)
      .field("keepImages", JSON.stringify(["new:0", old]))
      .attach("images", PNG, "b.png")
      .expect(200);
    assert.equal(edited.body.data.images.length, 2);
    assert.equal(edited.body.data.images[1], old);
  });

  test("search settings are admin only, checked, and used in the sitemap", async () => {
    await api("put", "/site/pages/home").send({ title: "x" }).expect(401);
    const cookie = await login();
    const put = (url, body) => api("put", url).set("Cookie", cookie).send(body);
    await request(app).get("/sitemap.xml").expect(404);
    await put("/site/pages/home", {
      title: "Builders in Lucknow",
      description: "d",
    }).expect(200);
    await put("/site/pages/terms", { hidden: true }).expect(200);
    await put("/site/pages/nope", {}).expect(404);
    await put("/site/business", {
      phone: "98765 43210",
      mapLink: "javascript:alert(1)",
    }).expect(400);
    await put("/site/business", { phone: "98765 43210", name: "RSUS" }).expect(
      200
    );
    await api("post", "/site/seo")
      .set("Cookie", cookie)
      .field("siteUrl", "https://x.example/a")
      .expect(200);

    const { body } = await api("get", "/site").expect(200);
    assert.equal(body.data.pages.home.title, "Builders in Lucknow");
    assert.equal(body.data.business.phone, "9876543210");
    assert.equal(body.data.seo.siteUrl, "https://x.example");
    const sitemap = await request(app).get("/sitemap.xml").expect(200);
    assert.match(sitemap.text, /<loc>https:\/\/x\.example\/about<\/loc>/);
    assert.doesNotMatch(sitemap.text, /terms/);
  });

  test("unknown pages and bad IDs give clean errors", async () => {
    await api("get", "/nothing").expect(404);
    await api("post", "/home/home-detail").send({ id: "abc" }).expect(400);
  });
});
