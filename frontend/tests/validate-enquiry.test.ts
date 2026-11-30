import { describe, expect, test } from "bun:test";
import { validateEnquiry } from "../lib/validate-enquiry";

const valid = { name: "Asha Rao", email: "asha@example.com", enquiryType: "General enquiry", message: "A long enough message." };

describe("validateEnquiry", () => {
  test("accepts a complete enquiry", () => {
    expect(validateEnquiry(valid)).toEqual({});
  });

  test.each([
    ["name", " "],
    ["email", ""],
    ["email", "asha@example"],
    ["email", "a b@example.com"],
    ["enquiryType", ""],
    ["message", "         short"],
  ])("rejects %s = %j", (field, value) => {
    expect(Object.keys(validateEnquiry({ ...valid, [field]: value }))).toEqual([field]);
  });

  test.each(["first.last+tag@sub.example.co.in", "o'neil@example.ie", "a@b.co"])("accepts %s", (email) => {
    expect(validateEnquiry({ ...valid, email })).toEqual({});
  });
});
