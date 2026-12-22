// Prints all lesson data as JSON, for the Python tools in this folder.
const fs = require("fs"), path = require("path"), vm = require("vm");
const js = path.join(__dirname, "..", "js"), ctx = vm.createContext({});
const files = fs.readdirSync(path.join(js, "lessons")).sort().map((f) => "lessons/" + f);
let src = [...files, "harness.js"].map((f) => fs.readFileSync(path.join(js, f), "utf8")).join("\n");
vm.runInContext(src + "\nout = JSON.stringify({ STAGES, LESSONS, HELPERS, HARNESS });", ctx);
process.stdout.write(ctx.out);
