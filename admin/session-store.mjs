import session from 'express-session';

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
