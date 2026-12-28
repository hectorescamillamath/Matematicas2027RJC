# Matemáticas 10° RJC · 2027

Aula virtual del Colegio Rufino José Cuervo IED: notas por periodo, práctica, recursos y libro de texto.

**Abrir:** https://hectorescamillamath.github.io/Matematicas2027RJC/
**Ver con un estudiante ficticio:** https://hectorescamillamath.github.io/Matematicas2027RJC/?demo (o `?demo=acudiente`)

## Conectar la hoja de Google
1. Sube el modelo `Matematicas2027RJC.xlsx` a Drive, ábrelo y usa **Archivo > Guardar como Hojas de cálculo de Google**.
2. En esa copia: **Extensiones > Apps Script**, pega `google/Codigo.gs`, guarda, ejecuta `preparar` y autoriza.
3. **Implementar > Nueva implementación > Aplicación web**, ejecutar como «Yo» y acceso «Cualquier usuario».
4. Copia la dirección que termina en `/exec` en `config.js`.

Si cambias el código de Google: **Implementar > Administrar implementaciones > Editar > Versión nueva**.

## Ingreso
Se piden el curso y la clave. Cada estudiante tiene la suya y su acudiente otra distinta: el acudiente confirma citaciones; el estudiante registra práctica y autoevaluación. El menú **Aula 2027** de la hoja genera las claves y avisa si hay repetidas.

## Pestañas de la hoja
| Pestaña | Para qué |
|---|---|
| `Estudiantes` | Lista general, claves y datos del acudiente (estos datos no salen de la hoja). |
| `Notas` | Una fila por código. Para otra actividad, inserta una columna dentro del periodo, antes de la columna gris. |
| `Guias`, `Talleres`, `Libro` | El enlace se publica al escribir «Sí» en la última columna. |
| `Citaciones` | Para un código, un curso, varios separados por coma o TODOS. |
| `Seguimiento` | Comentarios del proceso que aparecen en Desempeño. |
| `Videos` | El código del tema ofrece el video cuando un estudiante falla en la práctica. |
| `Configuracion` | Nota mínima, niveles de desempeño y promedio del curso. |
| `Confirmaciones`, `Autoevaluaciones`, `Juegos` | Las llena la plataforma. |

Los cambios de recursos tardan hasta 5 minutos en verse. Los PDF de Drive deben estar compartidos con «Cualquier persona con el enlace»; la hoja, nunca.

## Archivos
- `contenido.js`: rúbrica, tarjetas de estudio y banco de preguntas conceptuales (`BANCO`).
- `generadores.js`: ejercicios por tema, cada uno con su solución paso a paso.
- `proceso.js`: Desempeño, Citaciones y datos ficticios de la demostración.
- `practica.js`: modos de práctica. Un tema nuevo se agrega en `MODES` y entra solo en «Preguntas mezcladas».

No subas a este repositorio nombres, documentos ni notas de estudiantes: es público.
