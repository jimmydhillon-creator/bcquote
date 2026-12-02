/* Regional planning assumptions, not BC Quote transaction prices. */
(function wire(model,budget){
 const money=new Intl.NumberFormat("en-CA",{style:"currency",currency:"CAD",maximumFractionDigits:0});
 const format=range=>range.map(n=>money.format(n)).join(" – ");
 document.querySelectorAll("form[data-reno-budget]").forEach(form=>{
 const out=form.querySelector("output"), button=form.querySelector("button");if(!out||!button)return;
 const read=name=>form.elements.namedItem(name);
 form.addEventListener("submit",event=>{
 event.preventDefault();
 if(!form.checkValidity()){form.reportValidity();return;}
 const kind=form.dataset.renoBudget,scope=read("scope").value,area=read("area")?read("area").valueAsNumber:1,contingency=Number(read("contingency").value),extra=read("extra").valueAsNumber;
 const result=budget(kind,scope,area,contingency,extra,model);
 if(!result){out.textContent="Please check your project inputs.";return;}
 out.textContent="Base planning range: "+format(result.base)+". With your separate allowance and contingency: "+format(result.total)+". This is not a quote; tax is not calculated and actual costs may exceed the range.";
 });
 form.addEventListener("input",()=>{out.textContent="";});
 button.disabled=false;
 });
})({"kitchen":{"refresh":[15000,25000],"standard":[25000,45000],"mid":[45000,85000],"custom":[85000,200000]},"bathroom":{"powder":[8000,18000],"standard":[15000,25000],"mid":[25000,50000],"ensuite":[40000,100000]},"basement":{"standard":[60,130],"extensive":[100,175]}},function budget(kind,scope,area,contingency,extra,model){
 const rates=model[kind]?.[scope]; if(!rates||![0,10,15,20,25].includes(contingency)||!Number.isFinite(extra)||extra<0||extra>1000000)return null;
 const units=kind==="basement"?area:1;if(!Number.isFinite(units)||units<1||(kind==="basement"&&(units<300||units>2000)))return null;
 const base=rates.map(x=>x*units);return {base,total:base.map(x=>Math.round((x+extra)*(1+contingency/100)))};
});
