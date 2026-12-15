import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const src=readFileSync(new URL("../src/storefront/App.jsx",import.meta.url),"utf8");
test("Routes using Navigate import Navigate from react-router-dom",()=>{
  const importLine=src.split("\n").find(line=>line.includes('from "react-router-dom"'))||"";
  if(src.includes("<Navigate "))assert.match(importLine,/\bNavigate\b/);
});
