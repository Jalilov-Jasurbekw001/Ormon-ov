import { test } from "node:test";
import assert from "node:assert/strict";
import { plants, team, gallery, layers, filterItems } from "../content.js";
test("all items and empty search",()=>assert.deepEqual(filterItems(plants,"Barchasi",""),plants));
test("category filter",()=>assert.equal(filterItems(plants,"Cho‘l o‘simliklari").length,1));
test("search is case insensitive and trims",()=>assert.equal(filterItems(plants,"Barchasi","  SAKSOVUL ").length,1));
test("apostrophe variants normalize",()=>assert.equal(filterItems(plants,"Barchasi","qayrag'och").length,1));
test("no result",()=>assert.deepEqual(filterItems(team,"Barchasi","xyz"),[]));
test("gallery categories and map layers",()=>{assert.equal(filterItems(gallery,"Hudud").length,3); assert.equal(layers.length,3);});
