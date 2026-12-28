'use strict';
/* =========================================================================
   CONTENIDO EDITABLE. Debe cargarse ANTES de app.js.
   Guías, talleres, videos y libro se administran en la hoja de Google; las
   listas de aquí solo se usan mientras la hoja no esté conectada.
   ========================================================================= */
const DATA = {
  // --- Niveles de desempeño (de mayor a menor) y puntos en escala 1.0 - 5.0
  niveles: [{ n: 'Superior', p: 5 }, { n: 'Alto', p: 4 }, { n: 'Básico', p: 3 }, { n: 'Bajo', p: 2 }, { n: 'Muy bajo', p: 1 }],

  // --- Rúbrica: [criterio, [5 descriptores ordenados de MENOR a MAYOR desempeño]]
  rubrica: [
    ['Respeto Mutuo', [
      'No respeto a mis compañeros ni al profesor, interrumpo y uso lenguaje inapropiado.',
      'Respeto solo de vez en cuando, a veces interrumpo y uso lenguaje inapropiado.',
      'Casi siempre respeto, rara vez interrumpo o uso lenguaje inapropiado.',
      'Respeto a todos, casi nunca interrumpo y utilizo un lenguaje adecuado.',
      'Siempre muestro respeto a todos, no interrumpo y uso un lenguaje apropiado.']],
    ['Puntualidad', [
      'Llego tarde con frecuencia y no entrego mis tareas a tiempo.',
      'Llego tarde o entrego tarde mis tareas muy seguido, y esto afecta mi rendimiento.',
      'Llego a tiempo y entrego mis tareas en su mayoría a tiempo, aunque a veces me atraso.',
      'Generalmente soy puntual y entrego todo a tiempo, casi no afecta mi rendimiento.',
      'Siempre llego puntual y entrego todas mis tareas a tiempo.']],
    ['Participación Activa', [
      'No participo en clase ni en las actividades de grupo, muestro desinterés.',
      'Participo solo cuando me lo piden directamente.',
      'Participo en algunas ocasiones y muestro algo de interés.',
      'Participo frecuentemente y contribuyo en discusiones y actividades grupales.',
      'Siempre participo activamente, demuestro interés y ayudo a dinamizar las discusiones.']],
    ['Preparación', [
      'No traigo materiales ni tareas, y no reviso los temas antes de clase.',
      'A veces traigo materiales y tareas, y reviso los temas solo de forma superficial.',
      'Casi siempre vengo preparado, con la mayoría de materiales y tareas listos.',
      'Estoy bien preparado la mayor parte del tiempo, reviso los temas con profundidad.',
      'Siempre llego completamente preparado, con todos los materiales y tareas revisados.']],
    ['Ambiente de Aprendizaje', [
      'Contribuyo a un ambiente negativo y suelo distraer a mis compañeros.',
      'A veces contribuyo de forma negativa o distraigo a los demás.',
      'A veces contribuyo de forma positiva y rara vez distraigo a mis compañeros.',
      'Generalmente contribuyo a un ambiente positivo y motivo a otros.',
      'Siempre ayudo a crear un ambiente positivo y mantengo a mis compañeros enfocados.']],
    ['Colaboración', [
      'No trabajo en equipo ni participo en actividades grupales.',
      'Colaboro rara vez y solo cuando es estrictamente necesario.',
      'Colaboro algunas veces y hago aportes en el trabajo grupal.',
      'Colaboro con frecuencia y aporto significativamente en las actividades.',
      'Siempre colaboro de manera efectiva y ayudo a fomentar la colaboración.']],
    ['Responsabilidad', [
      'No asumo responsabilidad por mi aprendizaje y culpo a otros por mis errores.',
      'Asumo responsabilidad solo en ocasiones y suelo culpar a otros.',
      'Acepto mis errores a veces, aunque no siempre los corrijo.',
      'Generalmente reconozco y corrijo mis errores por iniciativa propia.',
      'Siempre asumo la responsabilidad de mis actos, corrijo errores y me esfuerzo por mejorar.']],
    ['Uso de Tecnología', [
      'Uso la tecnología de forma inadecuada y distraigo a los demás.',
      'A veces uso la tecnología mal y causo distracciones.',
      'Uso la tecnología adecuadamente la mayoría de las veces.',
      'Uso la tecnología de forma responsable casi siempre.',
      'Siempre uso la tecnología de forma adecuada y responsable para apoyar mi aprendizaje.']],
    ['Ayuda Mutua', [
      'No ayudo a mis compañeros y muestro indiferencia hacia sus necesidades.',
      'Rara vez ofrezco ayuda a mis compañeros.',
      'Ofrezco ayuda de vez en cuando, pero no siempre soy proactivo.',
      'Ayudo frecuentemente a mis compañeros y muestro interés en sus necesidades.',
      'Siempre estoy dispuesto a ayudar y me esfuerzo por apoyar a mis compañeros.']],
    ['Resolución de Problemas Matemáticos', [
      'No intento resolver problemas por mi cuenta.',
      'Rara vez intento resolver problemas y siempre necesito ayuda.',
      'A veces intento resolver problemas, aunque necesito apoyo.',
      'Generalmente resuelvo problemas por mi cuenta y pido ayuda solo cuando es necesario.',
      'Siempre intento resolver los problemas por mí mismo y busco ayuda solo si es indispensable.']],
    ['Organización y Gestión del Tiempo', [
      'No organizo mi tiempo y no completo mis tareas.',
      'Organizo mi tiempo rara vez y frecuentemente dejo tareas sin terminar.',
      'Organizo mi tiempo algunas veces y completo la mayoría de las tareas a tiempo.',
      'Generalmente organizo bien mi tiempo y cumplo con las tareas.',
      'Siempre organizo mi tiempo de forma eficiente y completo todas mis tareas a tiempo.']],
    ['Actitud y Motivación', [
      'Muestro una actitud negativa y no tengo motivación.',
      'Rara vez mantengo una actitud positiva, necesito mucha motivación externa.',
      'A veces mantengo una actitud positiva y tengo motivación moderada.',
      'Generalmente tengo una actitud positiva y estoy motivado.',
      'Siempre mantengo una actitud muy positiva y me siento altamente motivado.']]
  ],

  // --- Respaldo de guías y talleres: [periodo, título, enlace]. Sin enlace = "En preparación"
  guias: [
    [1, 'Operaciones, potencias y raíces'], [1, 'Operaciones entre fracciones'], [1, 'Ecuaciones de primer grado'], [1, 'Ecuaciones de segundo grado'], [1, 'Teorema de Pitágoras'],
    [2, 'Razones trigonométricas'], [2, 'Ángulos notables'], [2, 'Solución de triángulos rectángulos'], [2, 'Teorema del seno'], [2, 'Teorema del coseno'],
    [3, 'Grados, radianes y signos por cuadrante'], [3, 'Identidades trigonométricas fundamentales'], [3, 'Ecuaciones trigonométricas']
  ],
  talleres: [],

  // --- Respaldo de videos: [título, ID de YouTube, tema de práctica]
  videos: [
    ['Teorema de Pitágoras', 'Zl08roWOyIo', 'pit'],
    ['Solución de Triángulos usando Teorema de Pitágoras', 'LDDzSm9rpV0', 'pit'],
    ['Razones Trigonométricas', 'QiLtdiCRHHc', 'raz'],
    ['Razones Trigonométricas de Ángulos Notables', 'BrPx7drVTYY', 'raz'],
    ['Solución de triángulos rectángulos con Ángulos Notables', 'auKgPc5UHdw', 'raz'],
    ['Solución de triángulos rectángulos usando calculadora', '9PaRHH7GpkY', 'raz'],
    ['Funciones Trigonométricas inversas', 'GSEcaCt7Z_U', 'raz'],
    ['¿Cómo calcular el área de un triángulo sin conocer su altura?', 'thNzYoGTyNw', 'gen'],
    ['¿De dónde viene el Teorema de Seno?', 'ued7qilN76k', 'gen'],
    ['Teorema de Seno: ejemplo 1', 'z0BEiLcRh6s', 'gen'],
    ['Teorema de Seno: ejemplo 2', 'NtUWh2RQYCs', 'gen'],
    ['Teorema de Seno: ejemplo 3', 't5Lx6rpiMD8', 'gen'],
    ['¿El Teorema de Seno funciona siempre?', 'l42y8QoBg10', 'gen'],
    ['¿De dónde viene el Teorema de Coseno?', 'rzJ8ro0ipg8', 'gen'],
  ],

  // --- Respaldo del libro: ID del PDF en Drive (texto de 2026, provisional)
  libro: '18qJeVXECTi9NJO0Xao6EZQ6P6kk2MshT',

  // --- Tarjetas de estudio: tema → [anverso, reverso]
  tarjetas: {
    'Fracciones': [
      ['Fracción', 'a/b: el todo se divide en b partes iguales y se toman a. El denominador nunca es 0'],
      ['Fracciones equivalentes', 'Representan la misma cantidad: se multiplica o divide arriba y abajo por el mismo número. Ej.: 2/3 = 4/6'],
      ['Suma y resta con igual denominador', 'Se conserva el denominador y se suman o restan los numeradores'],
      ['Suma y resta con distinto denominador', 'Se amplifican las fracciones hasta tener como denominador el mcm. Ej.: 1/2 + 1/3 = 3/6 + 2/6 = 5/6'],
      ['Multiplicación de fracciones', 'Numerador por numerador y denominador por denominador: a/b · c/d = ac/bd'],
      ['División de fracciones', 'Se multiplica por la inversa de la segunda: a/b ÷ c/d = a/b · d/c'],
      ['Fracción irreducible', 'El numerador y el denominador no tienen divisores comunes distintos de 1. Ej.: 6/8 = 3/4']
    ],
    'Aritmética y álgebra': [
      ['Potencia', 'aⁿ = a · a · … · a (n veces). Ej.: 2⁵ = 32'],
      ['Raíz cuadrada', '√n es el número que, elevado al cuadrado, da n. Ej.: √49 = 7'],
      ['Jerarquía de operaciones', 'Paréntesis → potencias y raíces → × y ÷ → + y −'],
      ['Ecuación de primer grado', 'Haz la misma operación en ambos lados hasta despejar. ax + b = c ⇒ x = (c − b)/a'],
      ['Ecuación de segundo grado', 'ax² + bx + c = 0, con a ≠ 0'],
      ['Fórmula general', 'x = (−b ± √(b² − 4ac)) / 2a'],
      ['Discriminante', 'D = b² − 4ac. D > 0: dos soluciones reales. D = 0: una. D < 0: ninguna real'],
      ['Factorización', 'x² + bx + c = (x + p)(x + q), con p + q = b y p · q = c']
    ],
    'Triángulo rectángulo': [
      ['Hipotenusa y catetos', 'La hipotenusa es el lado opuesto al ángulo recto (el más largo). Los otros dos son los catetos'],
      ['Teorema de Pitágoras', 'a² + b² = c²  (c es la hipotenusa)'],
      ['Terna pitagórica', 'Tres enteros que cumplen a² + b² = c². Ej.: 3-4-5, 5-12-13, 8-15-17'],
      ['Seno', 'sen A = cateto opuesto / hipotenusa'],
      ['Coseno', 'cos A = cateto adyacente / hipotenusa'],
      ['Tangente', 'tan A = cateto opuesto / cateto adyacente = sen A / cos A'],
      ['Razones inversas', 'csc A = 1/sen A · sec A = 1/cos A · cot A = 1/tan A'],
      ['Hallar un ángulo', 'A = sen⁻¹(CO/H) = cos⁻¹(CA/H) = tan⁻¹(CO/CA)'],
      ['Elevación y depresión', 'Se miden desde la horizontal: hacia arriba (elevación) o hacia abajo (depresión)'],
      ['Seno y coseno notables', 'sen 30° = 1/2 · sen 45° = √2/2 · sen 60° = √3/2. cos 30° = √3/2 · cos 45° = √2/2 · cos 60° = 1/2'],
      ['Tangente notable', 'tan 30° = √3/3 · tan 45° = 1 · tan 60° = √3']
    ],
    'Triángulos oblicuos': [
      ['Suma de ángulos', 'A + B + C = 180°'],
      ['Teorema de seno', 'a/sen A = b/sen B = c/sen C'],
      ['¿Cuándo usar el Teorema de seno?', 'Cuando conoces un lado y su ángulo opuesto (casos ALA, AAL y LLA)'],
      ['Teorema de coseno', 'a² = b² + c² − 2bc·cos A'],
      ['Ángulo con cosenos', 'cos A = (b² + c² − a²) / (2bc)'],
      ['¿Cuándo usar el Teorema de Coseno?', 'Con dos lados y el ángulo entre ellos (LAL) o con los tres lados (LLL)'],
      ['Caso ambiguo (LLA)', 'Con dos lados y un ángulo no comprendido puede haber 0, 1 o 2 triángulos']
    ],
    'Ecuaciones trigonométricas': [
      ['Identidad fundamental', 'sen²x + cos²x = 1'],
      ['Identidades con tangente', 'tan x = sen x / cos x · 1 + tan²x = sec²x'],
      ['Radianes', '180° = π rad. Grados → radianes: × π/180. Radianes → grados: × 180/π'],
      ['Signos de las funciones trigonométricas por cuadrante', 'I: todas positivas · II: solo sen · III: solo tan · IV: solo cos'],
      ['Periodo', 'sen y cos: 2π (360°). tan: π (180°)'],
      ['Estrategia', 'Despeja la razón, halla el ángulo de referencia θ y ubica las soluciones según el signo'],
      ['sen x = k  (k > 0)', 'x = θ y x = 180° − θ  (cuadrantes I y II)'],
      ['sen x = −k', 'x = 180° + θ y x = 360° − θ'],
      ['cos x = k  (k > 0)', 'x = θ y x = 360° − θ'],
      ['cos x = −k', 'x = 180° − θ y x = 180° + θ'],
      ['tan x = k  (k > 0)', 'x = θ y x = 180° + θ'],
      ['tan x = −k', 'x = 180° − θ y x = 360° − θ'],
      ['Ángulo múltiple (sen 2x)', 'Resuelve 2x en [0°, 720°) y divide entre 2']
    ]
  }
};

/* =========================================================================
   BANCO DE PREGUNTAS CONCEPTUALES
   [tema, nivel 1-5, pregunta, [CORRECTA, distractor, distractor, distractor], explicación]
   La primera opción es siempre la correcta (la página las mezcla).
   Temas: arit, frac, lin, quad, pit, raz, gen, teq, cult (cultura matemática)
   Se usan en "Preguntas mezcladas" y en "¿Quién quiere ser millonario?".
   ========================================================================= */
const BANCO = [
  // Aritmética
  ['arit', 1, '¿Qué se resuelve primero en 8 + 2 × 5?', ['La multiplicación', 'La suma', 'Lo que esté a la izquierda', 'Da lo mismo'], 'La multiplicación va antes que la suma: 2 × 5 = 10 y 8 + 10 = 18.'],
  ['arit', 2, '¿Cuál es el resultado de −3 − 5?', ['−8', '8', '2', '−2'], 'Estás en −3 y retrocedes 5 unidades más: llegas a −8.'],
  ['arit', 3, '¿Cuánto vale (−2)⁴?', ['16', '−16', '8', '−8'], '(−2)(−2)(−2)(−2) = 16. Con exponente par, el resultado es positivo.'],
  ['arit', 4, '¿Entre qué enteros consecutivos está √50?', ['7 y 8', '6 y 7', '24 y 26', '5 y 6'], '7² = 49 y 8² = 64. Como 50 está entre 49 y 64, √50 está entre 7 y 8.'],
  ['arit', 5, '¿Cuál expresión es igual a 2³ × 2⁴?', ['2⁷', '2¹²', '4⁷', '4¹²'], 'Al multiplicar potencias de igual base se suman los exponentes: 3 + 4 = 7.'],
  // Fracciones
  ['frac', 1, '¿Cuál fracción es equivalente a 1/2?', ['4/8', '2/3', '3/5', '1/4'], '4/8 se simplifica dividiendo arriba y abajo entre 4: queda 1/2.'],
  ['frac', 2, '¿Cuál de estas fracciones es mayor?', ['3/4', '2/3', '5/8', '1/2'], 'Con denominador 24: 3/4 = 18/24, 2/3 = 16/24, 5/8 = 15/24 y 1/2 = 12/24.'],
  ['frac', 3, 'Para sumar 1/4 + 1/6, ¿cuál es el menor denominador común?', ['12', '24', '10', '6'], '12 es el menor número que es múltiplo de 4 y de 6 a la vez.'],
  ['frac', 4, 'Dividir entre 1/3 es lo mismo que…', ['multiplicar por 3', 'dividir entre 3', 'multiplicar por 1/3', 'restar 1/3'], 'Dividir entre una fracción es multiplicar por su inversa. La inversa de 1/3 es 3.'],
  ['frac', 5, 'Se gasta la mitad del dinero y luego un tercio de lo que quedaba. ¿Qué fracción queda?', ['1/3', '1/6', '2/3', '1/5'], 'Tras gastar la mitad queda 1/2. Un tercio de 1/2 es 1/6. Queda 1/2 − 1/6 = 1/3.'],
  // Primer grado
  ['lin', 1, 'Si x + 7 = 12, ¿qué operación despeja x?', ['Restar 7 en ambos lados', 'Sumar 7 en ambos lados', 'Dividir entre 7', 'Restar 12 en ambos lados'], 'La resta deshace la suma: x = 12 − 7 = 5.'],
  ['lin', 2, '¿Cuál es la solución de −4x = 20?', ['−5', '5', '24', '−80'], 'Divide ambos lados entre −4: x = 20/(−4) = −5.'],
  ['lin', 3, '"El doble de un número, aumentado en 3, es 15" se escribe…', ['2x + 3 = 15', '2(x + 3) = 15', 'x + 6 = 15', '3x + 2 = 15'], 'El doble del número es 2x. Aumentado en 3 es 2x + 3.'],
  ['lin', 4, '¿Cuántas soluciones tiene 2x + 1 = 2x + 5?', ['Ninguna', 'Una', 'Dos', 'Infinitas'], 'Al restar 2x queda 1 = 5, que es falso. Ningún valor de x la cumple.'],
  ['lin', 5, 'Un padre tiene 40 años y su hijo 10. ¿En cuántos años tendrá el doble de la edad del hijo?', ['20', '10', '15', '30'], '40 + x = 2(10 + x), entonces 40 + x = 20 + 2x y x = 20. Tendrán 60 y 30 años.'],
  // Segundo grado
  ['quad', 1, '¿Cuántas soluciones reales puede tener como máximo una ecuación de segundo grado?', ['2', '1', '3', 'Infinitas'], 'El exponente mayor es 2, así que hay a lo sumo dos soluciones reales.'],
  ['quad', 2, 'Si (x − 3)(x + 5) = 0, las soluciones son…', ['3 y −5', '−3 y 5', '3 y 5', '−3 y −5'], 'Cada factor se iguala a cero: x − 3 = 0 da 3, y x + 5 = 0 da −5.'],
  ['quad', 3, '¿Cuáles son las soluciones de x² = 36?', ['6 y −6', 'Solo 6', '18 y −18', 'Solo −6'], 'Tanto 6² como (−6)² son 36.'],
  ['quad', 4, 'Si el discriminante es negativo, la ecuación…', ['no tiene soluciones reales', 'tiene una solución', 'tiene dos soluciones reales', 'tiene infinitas soluciones'], 'En la fórmula general aparecería la raíz cuadrada de un número negativo.'],
  ['quad', 5, 'Un rectángulo tiene área 24 y su largo mide 2 más que el ancho. ¿Cuánto mide el ancho?', ['4', '6', '12', '3'], 'x(x + 2) = 24, es decir x² + 2x − 24 = 0 = (x + 6)(x − 4). La medida positiva es 4.'],
  // Pitágoras
  ['pit', 1, '¿Cómo se llama el lado opuesto al ángulo recto?', ['Hipotenusa', 'Cateto', 'Base', 'Apotema'], 'La hipotenusa es el lado más largo del triángulo rectángulo.'],
  ['pit', 2, 'Según Pitágoras, en un triángulo rectángulo…', ['a² + b² = c²', 'a + b = c', 'a · b = c', 'a² − b² = c²'], 'La suma de los cuadrados de los catetos es el cuadrado de la hipotenusa.'],
  ['pit', 3, '¿Cuál terna puede formar un triángulo rectángulo?', ['6, 8, 10', '4, 5, 6', '5, 6, 7', '7, 8, 9'], '6² + 8² = 36 + 64 = 100 = 10².'],
  ['pit', 4, '¿Cuánto mide la diagonal de un cuadrado de lado 1?', ['√2', '1', '2', '1/2'], 'La diagonal es la hipotenusa: d² = 1² + 1² = 2.'],
  ['pit', 5, 'Una escalera de 5 m se apoya con el pie a 3 m de la pared. ¿A qué altura llega?', ['4 m', '2 m', '8 m', '5,8 m'], 'La escalera es la hipotenusa: h² = 5² − 3² = 16, entonces h = 4 m.'],
  // Razones trigonométricas
  ['raz', 1, 'En un triángulo rectángulo, el seno de un ángulo agudo es…', ['opuesto / hipotenusa', 'adyacente / hipotenusa', 'opuesto / adyacente', 'hipotenusa / opuesto'], 'sen A = cateto opuesto / hipotenusa.'],
  ['raz', 2, '¿Cuánto vale sen 30°?', ['1/2', '√3/2', '√2/2', '1'], 'En el triángulo 30°-60°-90°, el cateto opuesto a 30° es la mitad de la hipotenusa.'],
  ['raz', 3, 'La tangente de un ángulo también se puede calcular como…', ['sen/cos', 'cos/sen', 'sen · cos', '1/sen'], 'tan A = opuesto/adyacente = sen A / cos A.'],
  ['raz', 4, 'Si sen A = 3/5 y A es agudo, ¿cuánto vale cos A?', ['4/5', '2/5', '5/3', '3/4'], 'Los catetos son 3 y 4, y la hipotenusa es 5. El adyacente es 4: cos A = 4/5.'],
  ['raz', 5, 'Un árbol proyecta una sombra de 10 m cuando el sol está a 45° de elevación. ¿Cuál es su altura?', ['10 m', '5 m', '14,1 m', '20 m'], 'tan 45° = altura/10 y tan 45° = 1, así que la altura es 10 m.'],
  // Triángulos oblicuos
  ['gen', 1, '¿Cuántos grados suman los ángulos internos de un triángulo?', ['180°', '90°', '270°', '360°'], 'En geometría plana siempre suman 180°.'],
  ['gen', 2, 'Un triángulo tiene ángulos de 50° y 60°. ¿Cuánto mide el tercero?', ['70°', '80°', '110°', '60°'], '180° − 50° − 60° = 70°.'],
  ['gen', 3, 'Conoces dos lados y el ángulo entre ellos. ¿Con qué empiezas?', ['Teorema del coseno', 'Teorema del seno', 'Teorema de Pitágoras', 'Teorema de Tales'], 'En el caso LAL no hay un lado con su ángulo opuesto conocido, por eso se usa el coseno.'],
  ['gen', 4, 'Si el ángulo A mide 90°, el teorema del coseno se convierte en…', ['el teorema de Pitágoras', 'el teorema del seno', 'la suma de ángulos', 'una identidad falsa'], 'cos 90° = 0, así que a² = b² + c² − 0 = b² + c².'],
  ['gen', 5, '¿En cuál caso puede haber dos triángulos distintos con los mismos datos?', ['Dos lados y un ángulo no comprendido', 'Tres lados', 'Dos ángulos y un lado', 'Dos lados y el ángulo entre ellos'], 'Es el caso ambiguo (LLA): puede haber 0, 1 o 2 triángulos.'],
  // Ecuaciones trigonométricas
  ['teq', 1, '¿A cuántos radianes equivalen 180°?', ['π', 'π/2', '2π', '3π/2'], '180° = π rad.'],
  ['teq', 2, '¿Cuánto vale sen²x + cos²x?', ['1', '0', '2', 'tan x'], 'Es la identidad pitagórica fundamental.'],
  ['teq', 3, '¿En qué cuadrantes es positivo el coseno?', ['I y IV', 'I y II', 'II y III', 'I y III'], 'El coseno es la coordenada x en el círculo unitario: positiva a la derecha.'],
  ['teq', 4, '¿Cuántas soluciones tiene sen x = 2?', ['Ninguna', 'Una', 'Dos', 'Infinitas'], 'El seno siempre está entre −1 y 1.'],
  ['teq', 5, '¿Cuántas soluciones tiene sen 2x = 1/2 para 0° ≤ x < 360°?', ['4', '2', '1', '8'], '2x recorre dos vueltas completas y en cada una hay dos soluciones.'],
  // Cultura matemática
  ['cult', 1, '¿Cuánto vale aproximadamente π?', ['3,14', '2,71', '1,61', '9,81'], 'π ≈ 3,14159… es la razón entre la circunferencia y su diámetro.'],
  ['cult', 2, '¿Qué significa la palabra "trigonometría"?', ['Medida de triángulos', 'Tres medidas', 'Estudio de los astros', 'Dibujo de ángulos'], 'Viene del griego: trígonon (triángulo) y métron (medida).'],
  ['cult', 3, '¿Quién escribió los "Elementos", obra clásica de la geometría?', ['Euclides', 'Hiparco', 'Pitágoras', 'Newton'], 'Euclides los escribió hacia el año 300 a. C.'],
  ['cult', 4, '¿A qué astrónomo griego se le llama "padre de la trigonometría"?', ['Hiparco', 'Euclides', 'Arquímedes', 'Tales'], 'Hiparco de Nicea elaboró las primeras tablas de cuerdas (siglo II a. C.).'],
  ['cult', 5, '¿Cuál es el periodo de la función seno?', ['2π', 'π', 'π/2', '4π'], 'sen(x + 2π) = sen x.']
];
