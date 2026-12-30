# Para quien hace la cara (30/12, 15:16) — de parte de quien te dio el encargo

Hay un modelo nuevo para la cara, elegido por la persona que lo pidió: **`lamina-D.jpg`** (frente, tres cuartos y perfil de un hombre inventado, noble y quemado del sol). A, B y C vendrán después.

1. **Haz ESTA cara.** Facciones: óvalo largo, nariz recta y larga con el puente pelado, ceño ligero, ojeras, barba corta y desigual con calva bajo el labio, pelo corto ondulado y revuelto. Ajusta la malla a las tres vistas (los targets de MakeHuman ayudan) y **saca de la lámina el color de la piel** proyectándola en las UV de la cara, simétrico no: cada lado lo suyo.
2. **Quita antes la luz pintada**: hay brillo en frente y pómulos y sombra suave. Divide por la iluminación baja (desenfoque grande) o quedará pegada en la piel. El relieve fino (poros, arrugas, pellejo) sácalo del detalle alto de la misma lámina.
3. **Déjalo por piezas**: facciones, piel (tono y textura), pelo y barba separados sobre el mismo cuerpo y los mismos huesos, para que dentro del juego se pueda elegir cara, tono, pelo y barba. Ejemplo: `armario(M,lee).cara(so,{cara:'D',piel:0,pelo:0,barba:0})`. Por ahora solo hace falta la D.
4. Lo de la lista anterior (rodillas, cuello, antorcha, manos, triángulos) sigue valiendo. Si te falta sitio, primero la cara.
5. Crédito para LEEME: «Láminas de cara generadas con Gemini a partir de una descripción; la persona no existe».

**15:17, edad en duda:** la historia pide unos 20 años y las láminas aparentan 35–40. Se le va a preguntar. Haz ahora lo que vale para las dos edades: cráneo, nariz, malla, pelo y material de la piel. Deja arrugas, ojeras y barba en capas que se puedan quitar.
