import session from 'express-session';
import {one} from './database.mjs';

export class MySqlSessionStore extends session.Store {
  constructor(pool) {
    super();
    this.pool=pool;
    this.cleanup=setInterval(()=>pool.execute('DELETE FROM cms_sessions WHERE expires_at<=UTC_TIMESTAMP(3)').catch(()=>{
      console.error('[cms] Expired session cleanup failed.');
    }),3600000);
    this.cleanup.unref();
  }

  get(id,callback) {
    one(this.pool,'SELECT data FROM cms_sessions WHERE id=? AND expires_at>UTC_TIMESTAMP(3)',[id])
      .then(row=>callback(null,row?.data),callback);
  }

  set(id,data,callback) {
    const expires=new Date(data.cookie.expires);
    this.pool.execute('INSERT INTO cms_sessions (id,data,expires_at) VALUES (?,?,?) ON DUPLICATE KEY UPDATE data=?,expires_at=?',
      [id,JSON.stringify(data),expires,JSON.stringify(data),expires]).then(()=>callback(),callback);
  }

  destroy(id,callback) {
    this.pool.execute('DELETE FROM cms_sessions WHERE id=?',[id]).then(()=>callback(),callback);
  }
}
