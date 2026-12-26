const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const express = require("express");
const cookieParser = require("cookie-parser");
const User = require("../models/User.model");

// Run with a local MongoDB server. Never use the application database for tests.
const port = Number(process.env.TEST_MONGO_PORT || 27017);
const dbName = "loomform_test_" + randomUUID().replaceAll("-", "");
const password = randomUUID();
let server, url, admin, shopper;

before(async () => {
  process.env.JWT_SECRET = randomUUID();
  await mongoose.connect(`mongodb://127.0.0.1:${port}/${dbName}`, { serverSelectionTimeoutMS: 5000 });
  await User.init();
  admin = await User.create({ name: "Owner", email: "admin@example.test", password, role: "admin" });
  // Match existing production records created before sessions were versioned.
  await User.collection.updateOne({ _id: admin._id }, { $unset: { sessionVersion: "" } });
  shopper = await User.create({ name: "Buyer", email: "buyer@example.test", password });
  const app = express();
  app.use(express.json(), cookieParser());
  app.use("/auth", require("../routes/auth.routes"));
  app.use("/orders", require("../routes/order.routes"));
  app.use("/settings", require("../routes/settings.routes"));
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  url = "http://127.0.0.1:" + server.address().port;
});

after(async () => {
  if (server) server.close();
  if (mongoose.connection.name === dbName && mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

async function request(path, method, cookie, body) {
  const res = await fetch(url + path, {
    method,
    headers: { "Content-Type": "application/json", Cookie: cookie || "" },
    body: JSON.stringify(body),
  });
  return {
    status: res.status,
    data: await res.json(),
    cookie: res.headers.get("set-cookie")?.split(";")[0],
  };
}
const login = (email, password) => request("/auth/login", "POST", null, { email, password });
const save = (cookie, fields) => request("/auth/account", "PUT", cookie, {
  name: "Studio Admin", email: admin.email, currentPassword: password, ...fields,
});

test("only the signed-in administrator can save changes", async () => {
  assert.equal((await save()).status, 401);
  const buyer = await login(shopper.email, password);
  assert.equal((await save(buyer.cookie)).status, 403);
  const { cookie } = await login(admin.email, password);
  for (const fields of [
    { name: " " }, { email: "invalid" }, { currentPassword: "" },
    { currentPassword: randomUUID() }, { newPassword: password, confirmPassword: password },
    { newPassword: "short", confirmPassword: "short" },
    { newPassword: randomUUID(), confirmPassword: randomUUID() },
    { newPassword: "é".repeat(40), confirmPassword: "é".repeat(40) },
  ]) {
    assert.equal((await save(cookie, fields)).status, 400);
  }
  assert.equal((await save(cookie, { email: shopper.email.toUpperCase() })).status, 409);
  assert.equal((await User.findById(admin.id)).name, admin.name);
});

test("name, email and password edits preserve identity, store settings and checkout", async () => {
  const { cookie } = await login(admin.email, password);
  const store = await request("/settings", "GET", cookie);
  assert.equal(store.status, 200);
  const name = await save(cookie, { name: "  Studio Admin ", role: "user", id: shopper.id });
  assert.equal(name.status, 200);
  assert.equal(name.data.user.id, admin.id);
  assert.equal(name.data.user.name, "Studio Admin");
  assert.equal(name.data.user.role, "admin");
  assert.equal(name.cookie, undefined);
  assert.equal((await User.findById(shopper.id)).name, "Buyer");

  const email = "studio@example.test";
  const changed = await save(cookie, { email: " Studio@Example.test " });
  assert.equal(changed.status, 200);
  assert.equal(changed.data.user.email, email);
  assert.equal((await login(admin.email, password)).status, 401);
  assert.equal((await request("/auth/me", "GET", cookie)).status, 401);
  const another = await login(email, password);
  assert.equal(another.status, 200);
  const newPassword = randomUUID();
  const result = await save(changed.cookie, { email, newPassword, confirmPassword: newPassword });
  assert.equal(result.status, 200);
  assert.equal(result.data.user.password, undefined);
  assert.equal(result.data.user.sessionVersion, undefined);
  assert.equal((await request("/settings", "GET", another.cookie)).status, 401);
  assert.deepEqual((await request("/settings", "GET", result.cookie)).data, store.data);
  assert.equal((await login(email, password)).status, 401);
  const fresh = await login(email, newPassword);
  assert.equal(fresh.status, 200);
  assert.equal((await request("/auth/me", "GET", fresh.cookie)).data.user.id, admin.id);
  const stored = await User.findById(admin.id).select("+password");
  assert.notEqual(stored.password, newPassword);
  assert.equal(await stored.comparePassword(newPassword), true);

  const order = { customer: "Test", email, phone: "0", address: "Test", city: "Test",
    items: [{ name: "Shirt", quantity: 1, price: 10 }], paymentMethod: "COD", subtotal: 10, total: 10 };
  for (const [session, expected] of [[null, null], [another.cookie, null], [fresh.cookie, admin.id]]) {
    const placed = await request("/orders", "POST", session, order);
    assert.equal(placed.status, 201);
    assert.equal(placed.data.order.user, expected);
  }
});
