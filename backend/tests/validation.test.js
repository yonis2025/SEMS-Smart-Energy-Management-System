const test = require("node:test");
const assert = require("node:assert/strict");
const { validateProfile } = require("../utils/profile");
const { validateReading } = require("../utils/energyReading");

const profile = { fullName: " SEMS Student ", email: " STUDENT@example.com ", currentPassword: "TestPassword123" };
const reading = { readingDate: "2026-12-01", consumptionKwh: 125, ratePerKwh: 0.15, notes: " Example " };

test("profile normalizes name and email", () => {
  const result = validateProfile(profile);
  assert.equal(result.fullName, "SEMS Student");
  assert.equal(result.email, "student@example.com");
});
test("profile requires current password and valid new password", () => {
  assert.ok(validateProfile({ ...profile, currentPassword: "" }).error);
  assert.ok(validateProfile({ ...profile, newPassword: "short" }).error);
});
test("invalid profile email rejected", () => assert.ok(validateProfile({ ...profile, email: "wrong" }).error));
test("role not accepted from profile input", () => assert.equal(validateProfile({ ...profile, role: "admin" }).role, undefined));
test("reading computes the electricity cost", () => {
  const result = validateReading(reading);
  assert.equal(result.value.totalCost, 18.75);
  assert.equal(result.value.notes, "Example");
});
test("invalid date rejected", () => assert.ok(validateReading({ ...reading, readingDate: "2026-02-30" }).error));
test("negative consumption rejected", () => assert.ok(validateReading({ ...reading, consumptionKwh: -5 }).error));
test("invalid rate rejected", () => assert.ok(validateReading({ ...reading, ratePerKwh: Infinity }).error));
