import mysql from 'mysql2/promise';

export function createPool(env=process.env,{migrate=false}={}) {
  const user=env[migrate?'CMS_MYSQL_MIGRATION_USER':'CMS_MYSQL_USER'];
  const password=env[migrate?'CMS_MYSQL_MIGRATION_PASSWORD':'CMS_MYSQL_PASSWORD'];
  const database=env.CMS_MYSQL_DATABASE;
  if (!user || !password || !database || (env.RENDER && !migrate && user==='root')) throw new Error('Set restricted CMS MySQL credentials and database.');
  return mysql.createPool({
    host:env.CMS_MYSQL_HOST||'127.0.0.1',port:Number(env.CMS_MYSQL_PORT||3306),
    user,password,database,timezone:'Z',charset:'utf8mb4',supportBigNumbers:true,bigNumberStrings:true,
    connectionLimit:8,queueLimit:32,connectTimeout:5000,multipleStatements:migrate,
  });
}

export async function transaction(pool,operation) {
  const connection=await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result=await operation(connection);
    await connection.commit();
    return result;
  } catch(error) {
    await connection.rollback();
    throw error;
  } finally {connection.release();}
}

export async function one(db, sql, parameters=[]) {
  const [[row]]=await db.execute(sql,parameters);
  return row;
}
