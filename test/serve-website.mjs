import {createServer} from "node:http";
import send from "next/dist/compiled/send/index.js";

// Use the pinned Next.js file sender so Chromium can seek in the exported MP4s
// with byte ranges, without starting an application server.
const root = process.env.PAGES_BASE_PATH ? "website/preview" : "website/out";
createServer((request, response) => {
  const [pathname] = request.url.split("?", 1);
  send(request, pathname, {root}).pipe(response);
}).listen(4173, "127.0.0.1");
