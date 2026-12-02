import session from 'express-session';
import {RedisStore} from 'connect-redis';
import {createClient} from 'redis';
import {createHmac} from 'node:crypto';

export async function connectStaffSessions(url,secret) {
  if(!/^rediss?:\/\//i.test(url)) throw new Error('Set CMS_SESSION_REDIS_URL to a Redis connection URL.');
  if(!secret||secret.length<32) throw new Error('Set a random session secret of at least 32 characters.');
  let client,timeout;
  let warned=false;
  try {
    client=createClient({url,disableOfflineQueue:true,socket:{connectTimeout:5000},
      commandOptions:{timeout:5000,rejectInFlight:true}});
    client.on('ready',()=>{warned=false;});
    client.on('error',error=>{
      if(warned) return;
      warned=true;
      console.error('[cms] Staff session storage unavailable:',error.code||error.name);
    });
    await Promise.race([client.connect(),new Promise((_,reject)=>{
      timeout=setTimeout(()=>reject(new Error()),10000);
    })]);
  } catch {
    if(client?.isOpen) client.destroy();
    throw new Error('Could not connect to the staff session store. Check CMS_SESSION_REDIS_URL.');
  } finally {
    clearTimeout(timeout);
  }
  const scope=createHmac('sha256',secret).update('cms-session-store').digest('hex').slice(0,32);
  const store=new RedisStore({client,prefix:'ceosuite:staff-session:'+scope+':',disableTouch:true});
  store.close=()=>{if(client.isOpen) client.destroy();};
  return store;
}

export class StaffSessions extends session.Store {
  #sessions=new Map();

  constructor() {
    super();
    this.cleanup=setInterval(()=>{
      for(const [id,entry] of this.#sessions) if(entry.expires<=Date.now()) this.#sessions.delete(id);
    },60000);
    this.cleanup.unref();
  }

  get(id,done) {
    const entry=this.#sessions.get(id);
    if(!entry||entry.expires<=Date.now()) {
      this.#sessions.delete(id);
      return done(null,null);
    }
    done(null,structuredClone(entry.data));
  }

  set(id,data,done) {
    if(!this.#sessions.has(id)&&this.#sessions.size>=1024) {
      // Prefer evicting a pre-login CSRF session over a signed-in user.
      const disposable=[...this.#sessions].find(([,entry])=>!entry.data.staff||entry.expires<=Date.now());
      if(!disposable) return done(Object.assign(new Error('Editor session capacity is busy.'),{status:503}));
      this.#sessions.delete(disposable[0]);
    }
    this.#sessions.set(id,{data:structuredClone(data),expires:new Date(data.cookie.expires).getTime()});
    done();
  }

  touch(id,data,done) {
    const entry=this.#sessions.get(id);
    if(entry) {
      entry.data.cookie=structuredClone(data.cookie);
      entry.expires=new Date(data.cookie.expires).getTime();
    }
    done();
  }

  destroy(id,done) {
    this.#sessions.delete(id);
    done?.();
  }

  close() {
    clearInterval(this.cleanup);
    this.#sessions.clear();
  }
}
