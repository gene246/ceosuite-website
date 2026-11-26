import bcrypt from 'bcrypt';
import {createInterface} from 'node:readline';
import {Writable} from 'node:stream';
import {pathToFileURL} from 'node:url';

export function hashPassword(password) {
  if(password.length<14||Buffer.byteLength(password)>72) {
    throw new Error('Use at least 14 characters and at most 72 UTF-8 bytes.');
  }
  return bcrypt.hash(password,12);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  if(!process.stdin.isTTY||process.argv.length!==2) {
    console.error('Run the command in an interactive terminal to enter the password privately.');
    process.exitCode=1;
  } else {
    const hidden=new Writable({write(_chunk,_encoding,done){done();}});
    const input=createInterface({input:process.stdin,output:hidden,terminal:true});
    input.once('SIGINT',()=>{process.stderr.write('\n');input.close();process.exitCode=130;});
    process.stderr.write('Staff password (hidden): ');
    input.question('',async password=>{
      input.close();
      process.stderr.write('\n');
      try {console.log(await hashPassword(password));}
      catch(error) {console.error(error.message);process.exitCode=1;}
    });
  }
}
