// Films and 3D models are served from a public R2 bucket when NEXT_PUBLIC_CDN_URL is set (read at build time), so they
// never load the web server. Without it they come from public/. The bucket keeps the same paths: see deploy/README.md.
const CDN=process.env.NEXT_PUBLIC_CDN_URL?.replace(/\/$/,'')??'';
export const cdn=(path:string)=>CDN&&path.startsWith('/')?CDN+path:path;
