"use strict";
// Run from any directory. Refuse to overwrite a previously delivered artifact.
const fs = require("node:fs");
const path = require("node:path");
const source = name => fs.readFileSync(path.join(__dirname, "../docs", name), "utf8").replaceAll("\r\n","\n");
if (!process.argv[2]) throw Error("Pass the output HTML path");
const output = path.resolve(process.argv[2]);
const scripts = ["app.js","shell.js"];
let html = source("index.html").replace('<html lang="tr">','<html lang="tr" data-start="planet">')
  .replace('<script src="theme.js"></script>', () => "<script>"+source("theme.js")+"</script>")
  .replace('<link rel="stylesheet" href="style.css">', () => "<style>"+source("style.css")+"</style>");
for (const name of scripts) html = html.replace('<script src="'+name+'" defer></script>', "");
html = html.replace("</body>", () => scripts.map(name => "<script>"+source(name)+"</script>").join("\n")+"\n</body>");
if (/<script\s+src|<link\s+rel|\burl\(/i.test(html) || !html.includes('document.setRatioGoal')) throw Error("Standalone validation failed");
fs.mkdirSync(path.dirname(output), {recursive:true});
fs.writeFileSync(output, html, {flag:"wx"});
console.log(output);
