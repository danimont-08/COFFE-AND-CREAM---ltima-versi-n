import mysql from "mysql2/promise";

export const bd = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "coffeecream_db"
});

console.log("Conexión exitosa a MySQL (PROMISE)");

bd.connect((err) => {
  if (err) {
    console.error("Error al conectar a MySQL:", err);
    return;
  }
  console.log("Conexión exitosa a MySQL");
});
