const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const repo = path.resolve(__dirname, '../..');
const root = path.join(repo, 'apps/backend');
const {categories: rawCategories, products: rawProducts} = require(root + '/scripts/catalog-fixtures.cjs');
const ts = require(require.resolve('typescript', {paths:[path.join(repo,'apps/storefront'),repo,...(process.env.ESHOP_PREVIEW_DEPS ? [process.env.ESHOP_PREVIEW_DEPS] : [])]}));
const Module = require('node:module');
const categories = rawCategories.map(c=>({handle:c.handle,name:c.name,parent_handle:rawCategories.find(p=>p.id===c.parentId)?.handle??null}));
const products = rawProducts.map(p=>({id:p.id,handle:p.handle,title:p.title,description:p.description,status:p.status??(p.isActive===false?'draft':'published'),metadata:{has_optional_attribute_gap:!p.color||!p.material||!p.sizeLength||!p.mountingMethod}, media:p.media??[],category:{...categories.find(c=>c.handle===rawCategories.find(r=>r.id===p.categoryId)?.handle),is_active:true},product_type:p.productType,variants:p.variants.map(v=>({id:v.id,sku:v.sku,title:v.title,options:{color:v.color??null,material:v.material??null,size_length:v.sizeLength??null,mounting_method:v.mountingMethod??null},price:{amount:v.priceAmount,currency_code:'RUB'},availability:{is_available:v.isActive!==false,is_sellable:v.isActive!==false,reason:v.isActive===false?'unavailable':null}}))}));
const canonical={requireSalesChannelId:()=> 'fixture',loadCanonicalCategories:async()=>categories,loadCanonicalProducts:async(_s,_id,filters)=>products.filter(p=>!filters.handle||p.handle===filters.handle).filter(p=>!filters.status||p.status===filters.status)};
function load(name){const file=root+'/src/catalog/'+name+'.ts'; const mod=new Module(file); mod.filename=file; mod.require=(name)=>name==='./canonical'?canonical:require(name); const src=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;mod._compile(src,file);return mod.exports;}
const {queryCatalog}=load('query'), {queryProductDetail}=load('product-detail');
let seq=0, carts=new Map();
const send=(res,status,data)=>{res.statusCode=status;res.end(JSON.stringify(data));};
// Demo-only API: in-memory carts; does not support authentication, orders or payments.
http.createServer(async(req,res)=>{
 res.setHeader('content-type','application/json');res.setHeader('access-control-allow-origin','*');res.setHeader('access-control-allow-methods','GET,POST,DELETE,OPTIONS');res.setHeader('access-control-allow-headers','*');
 if(req.method==='OPTIONS'){res.statusCode=204;return res.end();}
 try{
 const u=new URL(req.url,'http://127.0.0.1:3916'), p=u.pathname;
 if(p==='/store/catalog')return send(res,200,await queryCatalog({},Object.fromEntries(u.searchParams),['fixture']));
 if(p.startsWith('/store/product-detail/'))return send(res,200,await queryProductDetail({},{handle:decodeURIComponent(p.split('/').pop())},['fixture']));
 if(p==='/store/regions')return send(res,200,{regions:[{id:'reg-fixture',name:'Москва',currency_code:'rub'}]});
 if(p==='/store/customers/me')return send(res,401,{message:'Unauthorized, fixture guest'});
 if(p.startsWith('/store/carts')){
 let body={};if(req.method==='POST'){let s='';for await(const chunk of req)s+=chunk;body=JSON.parse(s||'{}');}
 let cart;
 const [, , ,cartId,part,lineId]=p.split('/');
 if(!cartId){cart={id:'cart-fixture-'+(++seq),currency_code:'rub',region_id:'reg-fixture',items:[],total:0};carts.set(cart.id,cart);}
 else{cart=carts.get(cartId);if(!cart)return send(res,404,{message:'cart not found'});}
 if(part==='line-items'){
 if(req.method==='DELETE'){cart.items=cart.items.filter(i=>i.id!==lineId);}
 else if(req.method==='POST'&&lineId){let i=cart.items.find(x=>x.id===lineId);if(i)i.quantity=body.quantity;}
 else if(req.method==='POST'){let product=products.find(x=>x.variants.some(v=>v.id===body.variant_id));let variant=product?.variants.find(v=>v.id===body.variant_id);if(!variant||!variant.availability.is_sellable)return send(res,400,{message:'Unavailable'});let item=cart.items.find(i=>i.variant_id===variant.id);if(item)item.quantity+=body.quantity;else cart.items.push({id:'line-fixture-'+(++seq),variant_id:variant.id,title:product.title,variant_sku:variant.sku,quantity:body.quantity,unit_price:variant.price.amount/100});}
 cart.items.forEach(i=>i.total=i.quantity*i.unit_price);cart.total=cart.items.reduce((s,i)=>s+i.total,0);
 }
 return send(res,200,req.method==='DELETE'?{parent:cart}:{cart});
 }
 send(res,404,{message:'fixture endpoint not implemented'});
 }catch(e){send(res,Math.max(400,e.statusCode||500),{error:{message:String(e.message),code:e.code}});}
}).listen(3916,'127.0.0.1',()=>console.log('Catalog fixture listening on 3916'));
