import test from "node:test";
import assert from "node:assert/strict";
import {productionIndexHtml} from "../scripts/production-html.mjs";
test("live build removes noindex, swaps title, and inserts canonical",()=>{
 const preview='<html><head><meta name="robots" content="noindex,nofollow"/><title>Safa Bliss Naturals — Development Preview</title><meta name="description" content="Safa Bliss Naturals storefront development preview. Orders are disabled." /></head></html>';
 const live=productionIndexHtml(preview);
 assert.ok(live.includes('content="index,follow"'));
 assert.ok(live.includes('https://safabliss.pk/'));
 assert.ok(!live.includes('Development Preview'));
});
test("live build blocks unexpected HTML shell",()=>assert.throws(()=>productionIndexHtml("<head></head>"),/blocked/));
