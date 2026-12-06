export async function inspectPng(bytes){
 const b=new Uint8Array(bytes),v=new DataView(b.buffer,b.byteOffset,b.byteLength);if(b.length<33||[137,80,78,71,13,10,26,10].some((x,i)=>b[i]!==x))throw Error('Arquivo não é PNG.');
 const width=v.getUint32(16),height=v.getUint32(20),depth=b[24],type=b[25];if(!width||!height||width>1600||height>1600||depth!==8||b[28]!==0||![2,6].includes(type))throw Error('PNG deve ser RGB/RGBA 8 bits, sem entrelaçamento, até 1600 px.');
 let chunks=[],total=0;for(let p=8;p+12<=b.length;){const n=v.getUint32(p);if(p+n+12>b.length)throw Error('PNG truncado.');const name=String.fromCharCode(...b.slice(p+4,p+8));if(name==='IDAT'){chunks.push(b.slice(p+8,p+8+n));total+=n;}p+=n+12;}
 const data=new Uint8Array(total);let pos=0;for(const c of chunks){data.set(c,pos);pos+=c.length;}
 const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();let all=[],len=0;const channels=type===6?4:3,stride=width*channels,expected=(stride+1)*height;
 while(true){const {value,done}=await reader.read();if(done)break;len+=value.length;if(len>expected){await reader.cancel();throw Error('PNG descompactado excede o tamanho declarado.');}all.push(value);}
 if(len!==expected)throw Error('PNG incompleto.');const raw=new Uint8Array(len);pos=0;for(const c of all){raw.set(c,pos);pos+=c.length;}
 let prev=new Uint8Array(stride),colors=new Set(),transparent=false;const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<height;y++){const f=raw[y*(stride+1)],row=raw.slice(y*(stride+1)+1,(y+1)*(stride+1));if(f>4)throw Error('Filtro PNG inválido.');for(let x=0;x<stride;x++){const a=x>=channels?row[x-channels]:0,c=x>=channels?prev[x-channels]:0;row[x]=(row[x]+(f===1?a:f===2?prev[x]:f===3?Math.floor((a+prev[x])/2):f===4?paeth(a,prev[x],c):0))&255;}for(let x=0;x<stride;x+=channels){const alpha=channels===4?row[x+3]:255;if(alpha!==0&&alpha!==255)throw Error('PNG contém transparências parciais/antialias. Use cores sólidas.');if(alpha===0)transparent=true;else colors.add(`${row[x]},${row[x+1]},${row[x+2]}`);if(colors.size>4)throw Error('PNG excede 4 cores sólidas.');}prev=row;}
 return {width,height,colors:colors.size,transparent};
}
