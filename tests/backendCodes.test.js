const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { mapBackendApiError } = require("../src/utils/backendCodes");

describe("mapBackendApiError", () => {
  it("maps 14 to PLAN_LIMIT", () => {
    assert.equal(mapBackendApiError(14, "").code, "PLAN_LIMIT");
  });
  it("maps 410 to AuthError", () => {
    const e = mapBackendApiError(410, "Gone");
    assert.equal(e.name, "AuthError");
  });
  it("maps unknown to API_ERROR", () => {
    assert.equal(mapBackendApiError(999, "x").code, "API_ERROR");
  });
});

const { classifyPollError } = require("../src/utils/request");

describe("poll pending errcode 1", () => {
  it("maps 1 to code \"1\" and classifyPollError pending", () => {
    const e = mapBackendApiError(1, "处理中, 请稍后");
    assert.equal(e.code, "1");
    assert.equal(e.noRetry, false);
    assert.equal(classifyPollError(e), "pending");
  });
});
