import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Usuario } from "../modelos/usuarioModelo.js";

export const registrar = async (req, res) => {
  const { fullName, email, password, phone } = req.body;

  if (!fullName || !email || !password || !phone) {
    return res.status(400).json({
      ok: false,
      msg: "Por favor completa todos los campos."
    });
  }

  try {
    const existe = await Usuario.buscarPorEmail(email);

    if (existe.length > 0) {
      return res.status(400).json({
        ok: false,
        msg: "Este correo ya está registrado."
      });
    }

    const passwordEncriptada = await bcrypt.hash(password, 10);

    await Usuario.crear({
      fullName,
      email,
      password: passwordEncriptada,
      phone
    });

    return res.json({
      ok: true,
      msg: "¡Registro exitoso! Ya puedes iniciar sesión."
    });

  } catch (err) {
    console.error("Error al registrar usuario:", err);
    res.status(500).json({
      ok: false,
      msg: "Error interno del servidor."
    });
  }
};

export const iniciarSesion = async (req, res) => {
  const { email, password } = req.body;

  try {
    const usuarios = await Usuario.buscarPorEmail(email);

    if (usuarios.length === 0) {
      return res.status(400).json({
        ok: false,
        msg: "No encontramos una cuenta con este correo."
      });
    }

    const usuario = usuarios[0];

    const coincide = await bcrypt.compare(password, usuario.password);

    if (!coincide) {
      return res.status(400).json({
        ok: false,
        msg: "La contraseña no es correcta."
      });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        role: usuario.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      ok: true,
      msg: "¡Bienvenido de nuevo!",
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.fullName,
        rol: usuario.role
      }
    });

  } catch (err) {
    console.error("Error en inicio de sesión:", err);
    res.status(500).json({
      ok: false,
      msg: "Error interno del servidor."
    });
  }
};
