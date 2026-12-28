# Matemáticas 10° RJC · 2027

Aula virtual del Colegio Rufino José Cuervo IED: notas por periodo, práctica, recursos y libro de texto.

**Abrir:** https://hectorescamillamath.github.io/Matematicas2027RJC/
**Ver con un estudiante ficticio:** https://hectorescamillamath.github.io/Matematicas2027RJC/?demo

## Conectar la hoja de Google
1. Crea una hoja nueva y abre **Extensiones > Apps Script**. Pega `google/Codigo.gs` y guarda.
2. Ejecuta la función `instalar` y autoriza. Crea todas las pestañas con sus fórmulas.
3. **Implementar > Nueva implementación > Aplicación web**, ejecutar como «Yo» y acceso «Cualquier usuario».
4. Copia la dirección que termina en `/exec` en `config.js`.

Si cambias el código de Google: **Implementar > Administrar implementaciones > Editar > Versión nueva**.

## Uso diario de la hoja
| Pestaña | Para qué |
|---|---|
| `Notas` | Una fila por estudiante. Para otra actividad, inserta una columna dentro del periodo (antes de la columna gris) con su nombre y porcentaje. Celda vacía = «Sin publicar». |
| `Guias` | El enlace aparece solo cuando marcas **Aprobada**; mientras tanto dice «En preparación». |
| `Talleres` | Se muestran al marcar **Publicado**, agrupados por periodo. |
| `Videos` | El código del tema (`arit`, `frac`, `lin`, `quad`, `pit`, `raz`, `gen`, `teq`) lo ofrece como apoyo cuando un estudiante falla. |
| `Libro` | Libro completo o capítulos sueltos, en el orden indicado. |
| `Juegos`, `Resumen_Juegos`, `Autoevaluaciones` | Registro automático de los estudiantes. |

El menú **Aula 2027** revisa que los porcentajes sumen 100 %, rellena fórmulas y genera claves. Los cambios de recursos tardan hasta 5 minutos en verse. Los PDF de Drive deben estar compartidos con «Cualquier persona con el enlace».

## Archivos
- `contenido.js`: rúbrica, tarjetas de estudio y banco de preguntas conceptuales (`BANCO`).
- `generadores.js`: ejercicios por tema, cada uno con su solución paso a paso.
- `practica.js`: modos de práctica. Un tema nuevo se agrega en `MODES` y entra solo en «Preguntas mezcladas».

No subas a este repositorio nombres, documentos ni notas de estudiantes: es público.
