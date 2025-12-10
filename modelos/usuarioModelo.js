import { bd } from "../config/conexionBD.js";

export const Usuario = {
  crear: async (datos) => {
    const sql = `
      INSERT INTO users (fullName, email, password, phone, role)
      VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
      datos.fullName,
      datos.email,
      datos.password,
      datos.phone,
      "cliente"
    ];

    const [result] = await bd.query(sql, values);
    return result;
  },

  buscarPorEmail: async (email) => {
    const sql = "SELECT * FROM users WHERE email = ?";
    const [rows] = await bd.query(sql, [email]);
    return rows;
  }
};
