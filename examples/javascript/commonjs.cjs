const assert = require("node:assert/strict");

// #region commonjs
const { getRegions } = require("tanzania-geo");

getRegions().length; // 31
// #endregion commonjs

assert.equal(getRegions().length, 31);
console.log("javascript/commonjs: ok");
