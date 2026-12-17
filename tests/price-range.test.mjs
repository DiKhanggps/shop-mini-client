import test from "node:test";
import assert from "node:assert/strict";
import {formatPrice,parsePriceInput,makePriceRange,changePrice,pricePercent,priceAtPoint,nearestPriceEnd,priceQuery} from "../src/utils/priceRange.ts";
import {filterProducts,readFilters,paginateProducts} from "../src/utils/productExperience.ts";
const min=200000,max=1190000;
test("VND input accepts plain digits and correctly grouped thousands",()=>{
 assert.equal(parsePriceInput("1.190.000"),1190000);
 assert.equal(parsePriceInput(" 588000 "),588000);
 assert.equal(parsePriceInput("0"),0);
 assert.equal(formatPrice(1190000),"1.190.000");
});
test("invalid and unsafe input does not become a price",()=>{
 for(const x of ["","-100","1.5","1e6","1,000","abc","1.000.00","9007199254740992"])assert.equal(parsePriceInput(x),undefined);
});
test("initial range uses actual catalog bounds",()=>assert.deepEqual(makePriceRange(min,max),[min,max]));
test("incoming filters are sorted and slider positions constrained to bounds",()=>{
 assert.deepEqual(makePriceRange(min,max,1000000,500000),[500000,1000000]);
 assert.deepEqual(makePriceRange(min,max,0,2000000),[min,max]);
 assert.deepEqual(makePriceRange(min,max,2000000),[max,max]);
});
test("lower and upper handles cannot cross",()=>{
 assert.deepEqual(changePrice([500000,800000],0,999999,min,max),[800000,800000]);
 assert.deepEqual(changePrice([500000,800000],1,300000,min,max),[500000,500000]);
 assert.deepEqual(changePrice([500000,800000],0,-1,min,max),[min,800000]);
});
test("single-price category never divides by zero",()=>{
 assert.deepEqual(makePriceRange(500,500),[500,500]);
 assert.equal(pricePercent(500,500,500),0);
 assert.equal(priceAtPoint(15,10,100,500,500),500);
});
test("shared track conversion is bounded and reversible",()=>{
 assert.equal(priceAtPoint(10,10,200,min,max),min);
 assert.equal(priceAtPoint(210,10,200,min,max),max);
 assert.equal(priceAtPoint(110,10,200,min,max),695000);
 assert.equal(pricePercent(695000,min,max),50);
 assert.equal(priceAtPoint(-10,10,200,min,max),min);
 assert.equal(priceAtPoint(222,10,200,min,max),max);
 assert.equal(priceAtPoint(15,10,0,min,max),min);
});
test("nearest handle and overlapping handles remain selectable",()=>{
 assert.equal(nearestPriceEnd([400,800],450,1),0);
 assert.equal(nearestPriceEnd([400,800],750,0),1);
 assert.equal(nearestPriceEnd([400,800],600,1),1);
 assert.equal(nearestPriceEnd([500,500],499,1),0);
 assert.equal(nearestPriceEnd([500,500],501,0),1);
 assert.equal(nearestPriceEnd([500,500],500,0),0);
});
test("full bounds omit URL parameters and partial bounds preserve chosen prices",()=>{
 assert.deepEqual(priceQuery([min,max],min,max),[undefined,undefined]);
 assert.deepEqual(priceQuery([588000,max],min,max),[588000,undefined]);
 assert.deepEqual(priceQuery([min,899000],min,max),[undefined,899000]);
 assert.deepEqual(priceQuery([500000,500000],min,max),[500000,500000]);
});
test("shared price range integrates with real catalog filter and pagination",()=>{
 const items=[200000,588000,899000,1190000].map((price,id)=>({id,price,name:"Đèn",category:"Gia dụng",stock:1}));
 const [lo,hi]=priceQuery([588000,899000],min,max);
 const params=new URLSearchParams({minPrice:String(lo),maxPrice:String(hi),q:"den",inStockOnly:"true"});
 const filtered=filterProducts(items,readFilters(params),[]);
 assert.deepEqual(filtered.map(p=>p.price),[588000,899000]);
 assert.equal(paginateProducts(filtered,9).page,1);
});
