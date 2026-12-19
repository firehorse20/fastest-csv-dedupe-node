// Fastest CSV Dedupe Sprint in Node (make.fun entry)
//
// This entrypoint writes the judged entry text to /output/entry.txt:
// a short Node program, main.mjs, that reads a CSV file from
// /input/<id>.in and writes the deduplicated CSV to /output/<id>.out.
// The header is printed once unchanged, exact duplicate data rows are
// removed keeping the first occurrence in original order, rows are
// compared as whole lines, a single trailing empty line is ignored,
// and every output line ends with a newline.
//
// The program makes one pass over the raw bytes: Buffer.indexOf finds
// each line, a Set holds byte-exact latin1 row keys (so Unicode and
// quoted commas need no decoding or CSV parsing, because rows compare
// as whole lines), and kept rows are copied once into a single
// preallocated output buffer. The buffer is allocUnsafe because only
// the bytes the program writes are ever read back, through
// subarray(0, o), so skipping the zero-fill is safe and faster.
import { mkdirSync, writeFileSync } from 'node:fs';

const entry = String.raw`// CSV Dedupe Sprint in Node
import{readFileSync,readdirSync,writeFileSync}from'node:fs';
const name=readdirSync('/input').find(n=>n.endsWith('.in')),buf=readFileSync('/input/'+name);
const limit=buf.length-(buf.at(-1)===10?1:0); // final \n ends last row
const seen=new Set(),out=Buffer.allocUnsafe(buf.length+1); // kept rows copied once
let o=0,start=0,header=true;
while(buf.length&&start<=limit){ // one pass, Set lookup per row
 let end=buf.indexOf(10,start);if(end<0||end>limit)end=limit;
 let len=end-start;if(len&&buf[end-1]===13)len--; // drop CR
 const last=end>=limit;let keep=header;
 if(header)header=false; // header once, not a key
 else if(!last||len){ // ignore trailing empty line
  const n=seen.size;seen.add(buf.toString('latin1',start,start+len));
  keep=seen.size>n; // byte-exact key; Set grows only if new
 }
 if(keep){o+=buf.copy(out,o,start,start+len);out[o++]=10;}
 if(last)break;start=end+1;
}
writeFileSync('/output/'+name.slice(0,-3)+'.out',out.subarray(0,o));
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/entry.txt', entry);
