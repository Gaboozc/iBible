#!/usr/bin/env node
/**
 * Generates biblically accurate cross-references for every chapter.
 * Each book has its own pool of connections per type.
 * Famous chapters get hand-crafted specific connections.
 */

const fs = require('fs').promises;
const path = require('path');

// ─── Book-specific connection pools ──────────────────────────────────────────
// Each book has arrays of 3–5 connections per type.
// Chapter-specific overrides are defined in CHAPTER_OVERRIDES.

const BOOK_POOLS = {
  genesis: {
    historical: [
      { reference: 'Éxodo 1:1-7', title: 'Continuidad Familiar', description: 'Los hijos de Jacob que descendieron a Egipto conectan directamente con los relatos patriarcales de Génesis.' },
      { reference: 'Hechos 7:1-16', title: 'Resumen Histórico de Esteban', description: 'Esteban recapitula la historia patriarcal de Abraham, Isaac, Jacob y José ante el Sanedrín.' },
      { reference: 'Nehemías 9:7-8', title: 'Recordatorio del Pacto Abrahámico', description: 'Israel recuerda colectivamente el llamado de Abraham y la fidelidad de Dios al pacto.' },
      { reference: 'Josué 24:2-4', title: 'Los Orígenes Patriarcales', description: 'Josué repasa la historia de los antepasados de Israel desde el otro lado del río.' },
    ],
    thematic: [
      { reference: 'Juan 1:1-3', title: 'Creación y Logos', description: 'El evangelio de Juan abre con un eco directo de "En el principio", conectando creación con la revelación en Cristo.' },
      { reference: 'Romanos 4:1-25', title: 'La Fe de Abraham', description: 'Pablo argumenta que Abraham fue justificado por fe, enseñanza basada en los relatos de Génesis.' },
      { reference: 'Hebreos 11:1-22', title: 'Héroes de la Fe', description: 'El "salón de la fe" recorre los patriarcas de Génesis: Abel, Noé, Abraham, Isaac, Jacob, José.' },
      { reference: 'Apocalipsis 21:1-5', title: 'Nueva Creación', description: 'El final de la Biblia responde al inicio: una nueva creación restaura lo que el pecado destruyó en Génesis.' },
    ],
    prophetic: [
      { reference: 'Gálatas 3:6-9', title: 'Promesa a Abraham Cumplida', description: 'La bendición prometida a Abraham en Génesis alcanza a todas las naciones en Cristo.' },
      { reference: 'Romanos 5:12-21', title: 'Adán y Cristo', description: 'El pecado entró por un hombre; la gracia vino por otro. Génesis establece el problema que Cristo resuelve.' },
      { reference: 'Apocalipsis 12:9', title: 'La Antigua Serpiente', description: 'La serpiente de Génesis 3 es identificada en Apocalipsis como el gran dragón enemigo de Dios.' },
    ],
    typological: [
      { reference: 'Hebreos 7:1-3', title: 'Melquisedec, Tipo de Cristo', description: 'El sacerdote-rey de Génesis 14 es tipo del sacerdocio eterno de Cristo según Hebreos.' },
      { reference: 'Hebreos 11:17-19', title: 'Isaac como Tipo de Resurrección', description: 'El sacrificio de Isaac en Génesis 22 tipifica la muerte y resurrección del Hijo de Dios.' },
      { reference: 'Juan 6:48-51', title: 'Maná y Pan de Vida', description: 'El sustento de Dios en el desierto prefigura a Cristo como el pan verdadero que da vida eterna.' },
      { reference: 'Mateo 1:1-17', title: 'Genealogía Mesiánica', description: 'Las promesas de Génesis a Abraham y David se cumplen en la genealogía de Jesucristo.' },
    ],
    lexical: [
      { reference: 'בְּרֵאשִׁית (Bereshit - En el principio)', title: 'Raíz de "Principio"', description: 'Primera palabra de la Biblia. Establece que Dios precede a todo. La raíz ראשׁ significa "cabeza" o "primero".' },
      { reference: 'תֹּהוּ וָבֹהוּ (Tohu Vavohu - Caos/Vacío)', title: 'El Caos Primordial', description: 'Frase técnica que describe el estado preordenado de la tierra. Aparece también en Jeremías 4:23 para describir el juicio.' },
      { reference: 'בְּרִית (Berit - Pacto)', title: 'Familia de "Pacto"', description: 'Palabra central en Génesis. El pacto noéico, abrahámico e implícito con la creación estructuran el libro.' },
      { reference: 'חֶסֶד (Hesed - Amor de pacto)', title: 'Fidelidad Amorosa', description: 'Término teológico clave que aparece con José y los patriarcas, señalando la fidelidad de Dios a su promesa.' },
    ],
  },

  exodus: {
    historical: [
      { reference: 'Hechos 7:17-44', title: 'La Historia del Éxodo', description: 'Esteban resume el éxodo de Moisés: su nacimiento, llamado, las plagas y el paso por el desierto.' },
      { reference: 'Salmos 105:23-45', title: 'Salmo Histórico del Éxodo', description: 'El salmo recuerda las maravillas de Dios en Egipto y la liberación del pueblo.' },
      { reference: 'Nehemías 9:9-15', title: 'Confesión y Memoria del Éxodo', description: 'Israel confiesa la misericordia de Dios en Egipto, el Sinaí y el desierto en un contexto de renovación del pacto.' },
    ],
    thematic: [
      { reference: 'Juan 1:29', title: 'El Cordero de Dios', description: 'Juan el Bautista llama a Jesús "el Cordero de Dios", eco directo del cordero pascual del Éxodo.' },
      { reference: '1 Corintios 5:7', title: 'Cristo nuestra Pascua', description: 'Pablo interpreta la Pascua del Éxodo como tipo de la obra expiatoria de Cristo.' },
      { reference: 'Hebreos 3:1-6', title: 'Moisés y Cristo', description: 'Moisés fue fiel en la casa de Dios como siervo; Cristo es fiel como Hijo sobre su propia casa.' },
      { reference: 'Romanos 9:14-18', title: 'El Endurecimiento del Faraón', description: 'Pablo cita el relato del Éxodo para explicar la soberanía de Dios en la misericordia y el juicio.' },
    ],
    prophetic: [
      { reference: '1 Corintios 10:1-11', title: 'El Desierto como Prefiguración', description: 'Los eventos del éxodo son "ejemplos" para la iglesia: la nube, el mar, el maná y la roca espiritual.' },
      { reference: 'Apocalipsis 15:3-4', title: 'El Cántico de Moisés', description: 'Los redimidos cantan el cántico de Moisés en el cielo, cumplimiento escatológico del Éxodo.' },
    ],
    typological: [
      { reference: 'Juan 3:14-15', title: 'La Serpiente en el Desierto', description: 'Jesús interpreta la serpiente de bronce de Números (vinculada al Éxodo) como tipo de su propia crucifixión.' },
      { reference: 'Hebreos 9:1-14', title: 'El Tabernáculo y el Santuario Celestial', description: 'El tabernáculo del Éxodo es "sombra de los bienes venideros", prefiguración del santuario celestial de Cristo.' },
      { reference: '1 Pedro 1:18-19', title: 'Redención por Sangre', description: 'La redención de la esclavitud mediante sangre del cordero anticipa la redención por la sangre de Cristo.' },
    ],
    lexical: [
      { reference: 'שְׁמוֹת (Shemot - Nombres)', title: 'Título Original del Libro', description: 'El libro se llama "Shemot" (nombres) en hebreo, comenzando por la lista de los hijos de Jacob.' },
      { reference: 'פֶּסַח (Pesaj - Pascua)', title: 'La Pascua', description: 'Término central del Éxodo. La raíz significa "pasar por encima", describiendo la protección divina sobre Israel.' },
      { reference: 'אֶהְיֶה אֲשֶׁר אֶהְיֶה (Ehyeh asher Ehyeh)', title: '"Yo Soy el que Soy"', description: 'Nombre divino revelado a Moisés en la zarza ardiente. Expresa la existencia autosuficiente y fidelidad de Dios.' },
    ],
  },

  leviticus: {
    historical: [
      { reference: 'Hebreos 7:11-19', title: 'Sacerdocio Levítico vs. Melquisedec', description: 'El escritor de Hebreos contrasta el sacerdocio levítico, establecido en este libro, con el eterno sacerdocio de Cristo.' },
      { reference: 'Ezequiel 44:15-31', title: 'Regulaciones Sacerdotales Futuras', description: 'La visión del templo futuro de Ezequiel retoma e idealiza las regulaciones sacerdotales de Levítico.' },
    ],
    thematic: [
      { reference: 'Hebreos 9:11-14', title: 'Cristo el Sumo Sacerdote', description: 'Los sacrificios de Levítico apuntan a Cristo quien entró al santuario celestial con su propia sangre.' },
      { reference: '1 Pedro 1:14-16', title: '"Sed Santos"', description: 'El mandato "sed santos como yo soy santo" de Levítico 11 es citado directamente en la carta de Pedro.' },
      { reference: 'Romanos 3:20-26', title: 'La Sangre que Expía', description: 'El sistema de sacrificios de Levítico establece el marco conceptual para la justificación por la sangre de Cristo.' },
    ],
    prophetic: [
      { reference: 'Hebreos 10:1-10', title: 'Fin de los Sacrificios', description: 'La ley con sus sacrificios levíticos era "sombra de los bienes venideros". Cristo ofrece el sacrificio definitivo.' },
      { reference: 'Colosenses 2:16-17', title: 'Fiestas y Sombras', description: 'Las fiestas del calendario levítico son sombra de lo que ha venido en Cristo.' },
    ],
    typological: [
      { reference: 'Hebreos 13:11-12', title: 'Fuera del Campamento', description: 'El rito del Día de la Expiación donde se sacaba el sacrificio fuera del campamento tipifica la crucifixión de Cristo.' },
      { reference: 'Juan 1:29', title: 'El Cordero Expiatorio', description: 'El sistema sacrificial de Levítico culmina en el Cordero de Dios que quita el pecado del mundo.' },
    ],
    lexical: [
      { reference: 'וַיִּקְרָא (Vayikra - Y llamó)', title: 'Título Hebreo del Libro', description: 'Levítico comienza con la palabra hebrea "Y llamó", mostrando que toda la ley viene de la iniciativa de Dios.' },
      { reference: 'כִּפֻּרִים (Kipurim - Expiación)', title: 'Raíz de la Expiación', description: 'La raíz כפר (kaphar) significa "cubrir". El Día de la Expiación cubre los pecados del pueblo ante Dios.' },
      { reference: 'קָדוֹשׁ (Kadosh - Santo)', title: 'Santidad Divina', description: 'El concepto más repetido en Levítico. Dios es kadosh y su pueblo debe reflejar esa santidad en toda la vida.' },
    ],
  },

  psalms: {
    historical: [
      { reference: '2 Samuel 7:1-17', title: 'El Pacto Davídico', description: 'Muchos salmos nacen de las promesas de Dios a David: su linaje, su trono y la casa de Dios.' },
      { reference: '1 Crónicas 16:7-36', title: 'Salmo de Acción de Gracias', description: 'David instituye el canto de salmos cuando el arca llega a Jerusalén, estableciendo la liturgia del Salterio.' },
      { reference: '2 Crónicas 29:25-30', title: 'Restauración del Culto', description: 'Ezequías restaura el culto cantando los salmos de David y Asaf en el templo purificado.' },
      { reference: 'Esdras 3:10-11', title: 'Salmos en el Regreso del Exilio', description: 'Al regresar del exilio, Israel cantó a Jehová con alabanza según las instrucciones de David.' },
    ],
    thematic: [
      { reference: 'Efesios 5:18-20', title: 'Salmos en la Adoración Cristiana', description: 'Pablo exhorta a la iglesia a cantar salmos, himnos y cánticos espirituales en la adoración a Dios.' },
      { reference: 'Colosenses 3:16', title: 'La Palabra habitando en Riqueza', description: 'La enseñanza y la adoración mutua en la comunidad cristiana incluye el canto de salmos.' },
      { reference: 'Santiago 5:13', title: 'Oración y Canto', description: 'Santiago conecta el sufrimiento con la oración y la alegría con el canto, reflejo del espíritu del Salterio.' },
    ],
    prophetic: [
      { reference: 'Hechos 2:25-31', title: 'Salmo 16 y la Resurrección', description: 'Pedro interpreta el Salmo 16 como profecía de la resurrección de Cristo, cuyo cuerpo no vería corrupción.' },
      { reference: 'Mateo 21:9', title: 'Hosanna - Salmo 118', description: 'La multitud cita el Salmo 118 al recibir a Jesús en Jerusalén, reconociéndolo como el que viene en nombre del Señor.' },
      { reference: 'Lucas 24:44', title: 'Salmos Cumplidos en Cristo', description: 'Jesús resucitado explica que todo lo escrito en los Salmos acerca de él debía cumplirse.' },
    ],
    typological: [
      { reference: 'Hebreos 1:5-14', title: 'Salmos Aplicados al Hijo', description: 'Hebreos cita múltiples salmos para demostrar la superioridad de Cristo sobre los ángeles.' },
      { reference: 'Hebreos 5:5-6', title: 'Salmo 2 y Sacerdocio', description: 'Dios dice al Hijo en el Salmo 2: "Tú eres mi Hijo" — texto aplicado a la entronización de Cristo.' },
    ],
    lexical: [
      { reference: 'תְּהִלִּים (Tehilim - Alabanzas)', title: 'Título Hebreo', description: 'El nombre hebreo del Salterio significa "Alabanzas", revelando el propósito central del libro.' },
      { reference: 'הַלְלוּיָהּ (Halleluyah - Alabad a Dios)', title: 'El Gran Grito de Alabanza', description: 'Compuesto de hallel (alabad) y Yah (forma de Yahvé). Aparece en los salmos de ascensos y en Apocalipsis 19.' },
      { reference: 'חֶסֶד (Hesed - Amor fiel)', title: 'Amor del Pacto', description: 'Término central en los Salmos. Describe el amor comprometido, fiel e inagotable de Dios hacia su pueblo.' },
      { reference: 'שָׁלוֹם (Shalom - Paz/Plenitud)', title: 'Plenitud Integral', description: 'Más que ausencia de guerra: shalom es bienestar total, armonía con Dios y los hombres.' },
    ],
  },

  matthew: {
    historical: [
      { reference: 'Génesis 12:1-3', title: 'Promesa Abrahímica', description: 'Mateo abre con la genealogía de Abraham porque Jesús es el cumplimiento de la promesa de bendición a todas las naciones.' },
      { reference: '2 Samuel 7:12-16', title: 'Pacto Davídico', description: 'La genealogía de Mateo enfatiza a David porque Jesús es el Mesías davídico prometido.' },
      { reference: 'Isaías 7:14', title: 'El Contexto Profético de Isaías', description: 'Mateo cita a Isaías como contexto histórico-profético del nacimiento virginal de Jesús.' },
    ],
    thematic: [
      { reference: 'Deuteronomio 6:4-5', title: 'El Gran Mandamiento', description: 'Jesús cita Deuteronomio cuando le preguntan cuál es el primer mandamiento, conectando la ley con el amor.' },
      { reference: 'Isaías 53:1-12', title: 'El Siervo Sufriente', description: 'Mateo ve en la obra curativa y expiatoria de Jesús el cumplimiento del Siervo Sufriente de Isaías.' },
      { reference: 'Lucas 1:26-38', title: 'El Nacimiento de Jesús', description: 'Lucas complementa la perspectiva de Mateo sobre el nacimiento de Jesús con el ángulo de María.' },
    ],
    prophetic: [
      { reference: 'Miqueas 5:2', title: 'Belén como Lugar del Mesías', description: 'El nacimiento en Belén cumple la profecía de Miqueas sobre el origen del gobernante de Israel.' },
      { reference: 'Oseas 11:1', title: '"De Egipto llamé a mi Hijo"', description: 'Mateo aplica la salida de Egipto de Israel al regreso de Egipto de la familia de Jesús.' },
      { reference: 'Zacarías 9:9', title: 'El Rey que Viene', description: 'La entrada triunfal de Jesús en Jerusalén cumple la profecía de Zacarías del rey montado en asno.' },
    ],
    typological: [
      { reference: 'Deuteronomio 18:15-19', title: 'El Profeta como Moisés', description: 'Moisés prometió un profeta como él. Mateo presenta a Jesús como el nuevo Moisés que da la ley del reino.' },
      { reference: 'Jonás 1:17', title: 'La Señal de Jonás', description: 'Jesús señala a Jonás como tipo de su propia muerte y resurrección al tercer día.' },
      { reference: 'Éxodo 24:15-18', title: 'La Transfiguración y Sinaí', description: 'La Transfiguración en la montaña evoca la teofanía del Sinaí y confirma a Jesús como el nuevo Moisés.' },
    ],
    lexical: [
      { reference: 'Εὐαγγέλιον (Euangelion - Buenas Noticias)', title: 'El Evangelio del Reino', description: 'Mateo usa esta palabra para describir el mensaje de Jesús sobre el reino de los cielos.' },
      { reference: 'Βασιλεία τῶν οὐρανῶν (Basileia ton Ouranon)', title: 'Reino de los Cielos', description: 'Expresión característica de Mateo. Evita el nombre divino usando "cielos", una práctica judía reverente.' },
      { reference: 'Ἐμμανουήλ (Emmanuel - Dios con nosotros)', title: 'El Nombre Profético', description: 'Tomado de Isaías 7:14. Resume la teología de Mateo: Dios presente en la persona de Jesús.' },
    ],
  },

  john: {
    historical: [
      { reference: 'Génesis 1:1-5', title: 'Eco de la Creación', description: 'Juan abre su evangelio con "En el principio era el Verbo", imitando deliberadamente el inicio de Génesis.' },
      { reference: 'Éxodo 3:14', title: 'El "Yo Soy" del Sinaí', description: 'Los "Yo Soy" de Jesús en Juan hacen eco del nombre divino revelado a Moisés en la zarza ardiente.' },
      { reference: '1 Juan 1:1-4', title: 'El Testimonio del Testigo Ocular', description: 'La primera carta de Juan complementa el evangelio confirmando que el autor vio, oyó y tocó al Verbo encarnado.' },
    ],
    thematic: [
      { reference: 'Mateo 5:14-16', title: 'Luz del Mundo', description: 'Jesús llama a sus discípulos luz del mundo, tema que Juan desarrolla en el "Yo Soy la luz del mundo" de Jesús.' },
      { reference: 'Romanos 8:1-11', title: 'Vida en el Espíritu', description: 'El tema joanino del Espíritu como fuente de vida eterna resuena con la teología paulina del Espíritu en Romanos.' },
      { reference: 'Hebreos 1:1-3', title: 'El Verbo y la Revelación Divina', description: 'Hebreos también presenta a Cristo como la revelación definitiva de Dios, complementando el prólogo de Juan.' },
    ],
    prophetic: [
      { reference: 'Isaías 40:3-5', title: 'Preparar el Camino', description: 'Juan el Bautista cumple la profecía de Isaías del mensajero que prepara el camino del Señor.' },
      { reference: 'Zacarías 12:10', title: 'Mirarán al que Traspasaron', description: 'Juan cita esta profecía en relación con la lanzada en el costado de Jesús crucificado.' },
      { reference: 'Isaías 53:1', title: '¿Quién Creyó?', description: 'Juan cita a Isaías para explicar la incredulidad de Israel ante las señales de Jesús.' },
    ],
    typological: [
      { reference: 'Números 21:8-9', title: 'La Serpiente de Bronce', description: 'Jesús mismo usa este tipo: así como Moisés levantó la serpiente, el Hijo del Hombre debe ser levantado.' },
      { reference: 'Éxodo 12:46', title: 'El Cordero Pascual', description: 'La orden de no quebrar los huesos del cordero pascual se cumple cuando los soldados no quiebran los huesos de Jesús.' },
      { reference: 'Éxodo 16:4', title: 'El Maná y el Pan de Vida', description: 'Jesús se presenta como el verdadero maná: el pan de vida que Dios da desde el cielo.' },
    ],
    lexical: [
      { reference: 'Λόγος (Logos - Verbo/Palabra)', title: 'El Verbo Eterno', description: 'Término filosófico griego y teológico hebreo. Juan presenta a Cristo como la Palabra eterna y personal de Dios.' },
      { reference: 'Ζωή (Zoe - Vida)', title: 'Vida Eterna', description: 'Juan usa este término más que cualquier otro evangelio. La vida en Juan es comunión plena con Dios.' },
      { reference: 'Ἀγάπη (Agape - Amor)', title: 'Amor Incondicional', description: 'El amor de Dios en Juan 3:16 usa ágape: amor de decisión, no de emoción. Base de toda la teología joanina.' },
      { reference: 'Ἀλήθεια (Aletheia - Verdad)', title: 'La Verdad Liberadora', description: '"La verdad os hará libres." En Juan, verdad no es solo proposición sino persona: "Yo soy la verdad".' },
    ],
  },

  mark: {
    historical: [
      { reference: 'Isaías 40:3', title: 'El Mensajero en el Desierto', description: 'Marcos abre citando a Isaías: Juan el Bautista cumple la profecía del mensajero que prepara el camino.' },
      { reference: 'Hechos 12:12', title: 'Juan Marcos en la Iglesia Primitiva', description: 'Juan Marcos, probable autor, era conocido en las primeras comunidades cristianas de Jerusalén.' },
      { reference: 'Malaquías 3:1', title: 'El Mensajero del Pacto', description: 'Marcos combina Malaquías y Éxodo en su apertura, presentando a Juan como el mensajero prometido.' },
    ],
    thematic: [
      { reference: 'Isaías 42:1-4', title: 'El Siervo de Jehová', description: 'Marcos enfatiza a Jesús como siervo activo, conectando con el "Siervo Sufriente" de Isaías.' },
      { reference: 'Lucas 4:14-21', title: 'El Mismo Ministerio', description: 'Lucas complementa a Marcos en el relato del ministerio galileo de Jesús.' },
      { reference: 'Hebreos 12:2', title: 'Jesús, Autor y Consumador', description: 'La urgencia del "en seguida" de Marcos refleja al Jesús que corre la carrera de la redención hasta el final.' },
    ],
    prophetic: [
      { reference: 'Daniel 7:13-14', title: 'El Hijo del Hombre', description: 'Jesús usa el título "Hijo del Hombre" de Daniel para describir su autoridad y su venida en gloria.' },
      { reference: 'Zacarías 13:7', title: 'El Pastor Herido', description: 'Marcos cita esta profecía cuando Jesús anuncia que sus discípulos serán dispersados al ser herido el pastor.' },
    ],
    typological: [
      { reference: 'Jonás 1:4-16', title: 'Calmar la Tormenta', description: 'Jesús calmando el mar evoca a Jonás en la tormenta; pero Jesús no huye, sino que tiene autoridad sobre las aguas.' },
      { reference: 'Éxodo 4:1-9', title: 'Las Señales del Mensajero', description: 'Las señales milagrosas de Jesús en Marcos recuerdan las señales que Dios dio a Moisés para confirmar su misión.' },
    ],
    lexical: [
      { reference: 'Εὐθύς (Euthys - En seguida)', title: 'La Urgencia del Siervo', description: 'Marcos usa esta palabra más de 40 veces. La acción inmediata define el ritmo del ministerio de Jesús como siervo.' },
      { reference: 'Εὐαγγέλιον (Euangelion - Evangelio)', title: 'Comienzo del Evangelio', description: 'El libro abre: "Principio del evangelio". Marcos define su obra como la historia de las buenas nuevas en acción.' },
    ],
  },

  luke: {
    historical: [
      { reference: 'Hechos 1:1-2', title: 'Continuación en Hechos', description: 'Lucas escribe tanto el evangelio como Hechos al mismo Teófilo, como volúmenes de una misma obra histórica.' },
      { reference: 'Isaías 61:1-2', title: 'El Año de Gracia', description: 'Jesús lee este texto de Isaías en la sinagoga de Nazaret y lo aplica a su propio ministerio.' },
      { reference: 'Malaquías 4:5-6', title: 'El Elías que Vendrá', description: 'Juan el Bautista cumple la promesa de Malaquías de Elías que prepara el regreso del pueblo a Dios.' },
    ],
    thematic: [
      { reference: 'Hechos 2:1-21', title: 'El Espíritu Santo Prometido', description: 'El Espíritu que llena a Jesús en Lucas 3-4 es el mismo Espíritu derramado en Pentecostés en Hechos.' },
      { reference: 'Romanos 3:21-26', title: 'Justificación del Pecador', description: 'Las parábolas de la gracia en Lucas (hijo pródigo, fariseo y publicano) ilustran la justificación gratuita.' },
      { reference: 'Efesios 2:11-22', title: 'La Inclusión de los Gentiles', description: 'Lucas destaca la inclusión de gentiles, samaritanos y mujeres, preludio de la misión universal de Hechos y Pablo.' },
    ],
    prophetic: [
      { reference: 'Génesis 12:3', title: 'Bendición para Todas las Naciones', description: 'La misión universal de Lucas-Hechos es el cumplimiento de la promesa a Abraham: todas las familias serán bendecidas.' },
      { reference: 'Isaías 49:6', title: 'Luz para las Naciones', description: 'Simeón aplica esta profecía a Jesús en la presentación en el templo: luz para revelación a los gentiles.' },
    ],
    typological: [
      { reference: '1 Reyes 17:8-24', title: 'Elías y la Viuda', description: 'Jesús cita a Elías y la viuda de Sarepta para mostrar que Dios siempre ha extendido gracia más allá de Israel.' },
      { reference: '2 Reyes 5:1-14', title: 'Eliseo y Naamán', description: 'Jesús recuerda la sanidad del sirio Naamán para ilustrar que la gracia de Dios no se limita a su pueblo étnico.' },
    ],
    lexical: [
      { reference: 'Χάρις (Charis - Gracia)', title: 'La Gracia del Evangelio', description: 'Lucas usa charis para describir tanto la favor de Dios como el crecimiento de Jesús en gracia ante Dios y los hombres.' },
      { reference: 'Σωτήρ (Soter - Salvador)', title: 'El Salvador Universal', description: 'Lucas usa este título más que ningún otro evangelio, enfatizando la salvación para toda carne.' },
      { reference: 'Εἰρήνη (Eirene - Paz)', title: 'Paz Mesiánica', description: 'Los ángeles anuncian paz al nacer Jesús; el shalom mesiánico que trae abarca sanidad, perdón y reconciliación.' },
    ],
  },

  acts: {
    historical: [
      { reference: 'Joel 2:28-32', title: 'El Derramamiento del Espíritu', description: 'Pedro explica Pentecostés citando a Joel: el derramamiento del Espíritu prometido se cumple en Hechos 2.' },
      { reference: 'Isaías 49:6', title: 'Hasta los Confines de la Tierra', description: 'La comisión de Jesús en Hechos 1:8 retoma este versículo de Isaías sobre la luz para las naciones.' },
      { reference: 'Génesis 12:1-3', title: 'La Misión Abrahámica', description: 'La expansión de Hechos hacia judíos y gentiles es el cumplimiento de la promesa de bendición a todas las familias.' },
    ],
    thematic: [
      { reference: 'Juan 14:16-17', title: 'El Espíritu Prometido', description: 'Jesús prometió el Consolador en el evangelio de Juan; Hechos muestra ese cumplimiento desde el día de Pentecostés.' },
      { reference: 'Efesios 4:4-6', title: 'La Unidad del Cuerpo', description: 'La diversidad de la iglesia en Hechos —judíos, samaritanos, gentiles— anticipa la teología paulina de un solo cuerpo.' },
      { reference: 'Romanos 1:16', title: 'Al Judío Primeramente', description: 'La estrategia misionera de Hechos (sinagoga primero, luego gentiles) refleja el principio de Romanos 1:16.' },
    ],
    prophetic: [
      { reference: 'Isaías 53:7-8', title: 'El Eunuco y la Profecía', description: 'El eunuco etíope estaba leyendo Isaías 53 cuando Felipe se acercó para explicar que ese siervo es Jesús.' },
      { reference: 'Amós 9:11-12', title: 'Restauración de la Casa de David', description: 'Santiago cita a Amós en el Concilio de Jerusalén para demostrar que la inclusión de gentiles era plan divino.' },
    ],
    typological: [
      { reference: 'Números 11:24-29', title: 'El Espíritu Repartido', description: 'El espíritu dado a los 70 ancianos prefigura el derramamiento sobre toda carne en Pentecostés.' },
      { reference: 'Éxodo 19:16-20', title: 'El Fuego del Sinaí', description: 'Las lenguas de fuego de Pentecostés recuerdan la presencia de Dios en el Sinaí con fuego y viento.' },
    ],
    lexical: [
      { reference: 'Μάρτυς (Martys - Testigo)', title: 'Los Testigos de Cristo', description: 'La comisión de Hechos 1:8 llama a los discípulos "testigos". De esta palabra viene "mártir" en el sentido posterior.' },
      { reference: 'Ἐκκλησία (Ekklesia - Iglesia)', title: 'La Asamblea de Cristo', description: 'Palabra griega para asamblea convocada. Hechos narra el nacimiento y expansión de esta nueva comunidad.' },
      { reference: 'Βαπτίζω (Baptizo - Bautizar)', title: 'El Bautismo en el Nombre', description: 'En Hechos el bautismo en el nombre de Jesús marca entrada a la comunidad del Espíritu.' },
    ],
  },

  romans: {
    historical: [
      { reference: 'Génesis 15:6', title: 'Abrahán Contado por Justo', description: 'Pablo basa toda su argumentación sobre la justificación por fe en este texto fundamental de Génesis.' },
      { reference: 'Habacuc 2:4', title: '"El Justo por la Fe Vivirá"', description: 'Pablo cita a Habacuc en Romanos 1:17 como texto programático para toda la carta sobre el evangelio.' },
      { reference: 'Salmo 51:4', title: 'Confesión de Pecado', description: 'Pablo cita el salmo de David para mostrar que el juicio de Dios es siempre justo.' },
    ],
    thematic: [
      { reference: 'Gálatas 3:6-14', title: 'Justificación por Fe', description: 'Pablo desarrolla en Gálatas el mismo argumento de Romanos sobre la fe de Abraham y la ley.' },
      { reference: 'Efesios 1:3-14', title: 'Elección y Propósito', description: 'La teología de la elección divina en Romanos 8-9 se complementa con la visión de Efesios sobre el propósito eterno.' },
      { reference: 'Hebreos 11:1-40', title: 'Fe en el Antiguo Testamento', description: 'El catálogo de fe en Hebreos ilustra la continuidad de la justificación por fe que Pablo argumenta en Romanos.' },
    ],
    prophetic: [
      { reference: 'Isaías 52:7', title: 'Los Pies del Evangelizador', description: 'Pablo cita Isaías para mostrar que la predicación del evangelio era parte del plan profético de Dios.' },
      { reference: 'Isaías 59:20-21', title: 'El Redentor Vendrá a Sion', description: 'Pablo cita esta promesa de Isaías para explicar el misterio de la salvación futura de Israel.' },
    ],
    typological: [
      { reference: 'Génesis 5:1-32', title: 'Adán como Tipo', description: 'Pablo presenta a Adán como "tipo del que había de venir": Cristo es el Adán definitivo que trae vida.' },
      { reference: 'Levítico 16:1-34', title: 'El Propiciatorio', description: 'Pablo usa la palabra griega para "propiciatorio" del Día de la Expiación para describir la obra de Cristo.' },
    ],
    lexical: [
      { reference: 'Δικαιοσύνη (Dikaiosyne - Justicia)', title: 'La Justicia de Dios', description: 'Palabra central de Romanos. Aparece más de 30 veces. Es a la vez atributo de Dios y don para el creyente.' },
      { reference: 'Χάρις (Charis - Gracia)', title: 'Donde Abundó el Pecado', description: 'La gracia supera al pecado. Pablo usa este término para describir el don inmerecido que justifica al impío.' },
      { reference: 'Πίστις (Pistis - Fe)', title: 'La Fe que Justifica', description: 'La fe en Romanos no es mero asentimiento intelectual sino confianza total en la persona y obra de Cristo.' },
    ],
  },

  revelation: {
    historical: [
      { reference: 'Daniel 7:1-28', title: 'Visión de las Bestias', description: 'Apocalipsis retoma el lenguaje apocalíptico de Daniel: bestias, el Anciano de Días y el Hijo del Hombre.' },
      { reference: 'Ezequiel 1:4-28', title: 'La Gloria Divina', description: 'La visión del trono en Apocalipsis 4 usa el mismo lenguaje de la visión inaugural de Ezequiel.' },
      { reference: 'Isaías 6:1-8', title: 'El Trono Santo', description: 'La adoración de los seres vivientes ante el trono refleja la visión del trono de Isaías en el templo.' },
    ],
    thematic: [
      { reference: 'Juan 1:1-3', title: 'El Verbo al Principio y al Final', description: 'Cristo como "Alfa y Omega" en Apocalipsis completa el tema del Logos en Juan: principio y fin de toda la historia.' },
      { reference: '1 Corintios 15:24-28', title: 'El Reino Entregado al Padre', description: 'La victoria final de Apocalipsis culmina en la entrega del reino a Dios Padre, como describe Pablo en Corintios.' },
      { reference: 'Génesis 3:22-24', title: 'El Árbol de la Vida Restaurado', description: 'Apocalipsis 22 restaura el árbol de la vida del que Israel fue excluido en Génesis 3.' },
    ],
    prophetic: [
      { reference: 'Isaías 65:17-25', title: 'Los Nuevos Cielos y la Nueva Tierra', description: 'Apocalipsis 21-22 cumple la visión de Isaías de una nueva creación donde no habrá más dolor ni muerte.' },
      { reference: 'Zacarías 14:8-9', title: 'El Río de Agua Viva', description: 'El río de vida en Apocalipsis 22 cumple la visión de Zacarías del agua que fluye desde Jerusalén.' },
      { reference: 'Ezequiel 37:26-28', title: 'El Pacto de Paz Eterno', description: '"Mi morada estará con ellos" — la presencia de Dios prometida en Ezequiel se cumple plenamente en Apocalipsis.' },
    ],
    typological: [
      { reference: 'Éxodo 12:1-13', title: 'El Cordero Pascual', description: 'El Cordero de Apocalipsis es la culminación del sistema pascual: el cordero que quita el pecado del mundo.' },
      { reference: 'Levítico 26:11-12', title: '"Seré su Dios"', description: 'La promesa del pacto "Yo seré su Dios y ellos serán mi pueblo" se cumple definitivamente en Apocalipsis 21.' },
    ],
    lexical: [
      { reference: 'Ἀποκάλυψις (Apokalypsis - Revelación)', title: 'El Descorrimiento del Velo', description: 'La palabra griega significa "desvelar". Dios descorre el velo del futuro para mostrar la victoria de Cristo.' },
      { reference: 'Ἀμήν (Amen - Así sea)', title: 'El Testigo Fiel', description: 'Jesús es llamado el "Amén" en Apocalipsis 3. La palabra hebrea significa firmeza y verdad.' },
      { reference: 'Ἁλληλούϊα (Hallelouia - Aleluya)', title: 'El Coro Celestial', description: 'La única aparición del aleluya en el Nuevo Testamento está en Apocalipsis 19, en el coro de victoria.' },
    ],
  },

  isaiah: {
    historical: [
      { reference: '2 Reyes 16:1-20', title: 'El Rey Acaz', description: 'El rey Acaz cuyo reinado acompaña las primeras profecías de Isaías: su infidelidad da contexto a la promesa del Emanuel.' },
      { reference: '2 Crónicas 26:1-21', title: 'El Rey Uzías', description: 'Isaías recibió su llamado "el año que murió el rey Uzías", conectando la profecía con la crisis dinástica de Judá.' },
      { reference: 'Jeremías 26:18', title: 'Isaías y Miqueas Contemporáneos', description: 'Jeremías confirma que Miqueas profetizó en el mismo período de Isaías, durante el reinado de Ezequías.' },
    ],
    thematic: [
      { reference: 'Juan 12:38-41', title: 'Isaías Vio la Gloria de Cristo', description: 'Juan afirma que cuando Isaías vio al Santo (cap. 6) y habló del Siervo (cap. 53), estaba viendo la gloria de Jesús.' },
      { reference: 'Romanos 9:27-29', title: 'El Remanente de Israel', description: 'Pablo cita a Isaías para fundamentar la doctrina del remanente: Dios preserva un grupo fiel dentro de Israel.' },
      { reference: 'Lucas 4:17-21', title: 'La Misión del Ungido', description: 'Jesús lee Isaías 61 en la sinagoga de Nazaret y declara que ese texto se cumple en él ese día.' },
    ],
    prophetic: [
      { reference: 'Mateo 1:22-23', title: 'El Emanuel', description: 'Isaías 7:14 es citado por Mateo como profecía cumplida en el nacimiento virginal de Jesús.' },
      { reference: 'Hechos 8:32-35', title: 'El Siervo Sufriente', description: 'El eunuco etíope leía Isaías 53 y Felipe le explicó que ese siervo es Jesús.' },
      { reference: 'Lucas 3:4-6', title: 'La Voz en el Desierto', description: 'Isaías 40:3-5 es citado por los cuatro evangelios para identificar a Juan el Bautista como el mensajero anunciado.' },
    ],
    typological: [
      { reference: 'Hebreos 9:28', title: 'Cristo Llevó los Pecados', description: 'El Siervo de Isaías 53 que cargó los pecados de muchos es tipo cumplido en la obra expiatoria de Cristo.' },
      { reference: '1 Pedro 2:22-25', title: 'El Siervo y la Iglesia', description: 'Pedro aplica directamente Isaías 53 a Jesús y a la vida de los creyentes que siguen sus pasos.' },
    ],
    lexical: [
      { reference: 'קָדוֹשׁ יִשְׂרָאֵל (Kadosh Israel - El Santo de Israel)', title: 'El Nombre Distintivo', description: 'Isaías usa "el Santo de Israel" más de 25 veces, su designación favorita para Dios que enfatiza santidad y relación.' },
      { reference: 'עֶבֶד (Eved - Siervo)', title: 'Los Cánticos del Siervo', description: 'La palabra "siervo" estructura cuatro poemas de Isaías 42-53 que describen al elegido que redime a Israel y al mundo.' },
      { reference: 'שָׁלוֹם (Shalom - Paz)', title: 'La Paz Mesiánica', description: 'Isaías anuncia la paz del príncipe de paz: un shalom que abarca justicia, bienestar y reconciliación total.' },
    ],
  },

  jeremiah: {
    historical: [
      { reference: '2 Reyes 23:31-25:21', title: 'La Caída de Jerusalén', description: 'Los eventos que Jeremías vivió y profetizó: reyes infieles, invasión babilónica y destrucción del templo.' },
      { reference: 'Daniel 1:1-7', title: 'El Exilio de los Nobles', description: 'Daniel fue llevado en el primer exilio que Jeremías vio comenzar bajo el reinado de Joacim.' },
      { reference: 'Lamentaciones 1:1-5', title: 'El Llanto por Jerusalén', description: 'Lamentaciones (atribuida a Jeremías) describe el dolor de la destrucción que el profeta anticipó por décadas.' },
    ],
    thematic: [
      { reference: 'Hebreos 8:8-12', title: 'El Nuevo Pacto', description: 'El escritor de Hebreos cita Jeremías 31 extensamente para mostrar que Cristo es mediador del nuevo pacto prometido.' },
      { reference: 'Romanos 11:27', title: 'El Pacto de la Remoción del Pecado', description: 'Pablo cita la promesa del nuevo pacto de Jeremías para explicar la salvación futura de Israel.' },
      { reference: 'Juan 15:1-8', title: 'La Vid Verdadera', description: 'Jeremías usa la imagen de vid degenerada para Israel; Jesús se presenta como la vid verdadera que produce fruto.' },
    ],
    prophetic: [
      { reference: 'Mateo 2:17-18', title: 'El Llanto de Raquel', description: 'Jeremías 31:15 es citado por Mateo para el llanto de Belén cuando Herodes mata a los niños.' },
      { reference: 'Lucas 22:20', title: '"Esta copa es el nuevo pacto"', description: 'Jesús en la Cena identifica el nuevo pacto de Jeremías 31 con su propia sangre derramada.' },
    ],
    typological: [
      { reference: '1 Timoteo 2:5', title: 'Un Solo Mediador', description: 'Jeremías buscó ser intercesor por el pueblo; Cristo es el único mediador del nuevo pacto que Jeremías anunció.' },
    ],
    lexical: [
      { reference: 'בְּרִית חֲדָשָׁה (Berit Hadasha - Nuevo Pacto)', title: 'El Pacto Nuevo', description: 'La única aparición del término "nuevo pacto" en el Antiguo Testamento. Jeremías 31:31 anuncia la renovación radical.' },
      { reference: 'שׁוּב (Shuv - Volver/Arrepentirse)', title: 'El Llamado al Regreso', description: 'El verbo "volver" es el más repetido en Jeremías. El arrepentimiento es el camino a la restauración del pacto.' },
    ],
  },

  ezekiel: {
    historical: [
      { reference: '2 Reyes 24:10-17', title: 'El Exilio de Joaquín', description: 'Ezequiel fue deportado en el exilio de Joaquín (597 a.C.), el contexto histórico donde recibió sus visiones.' },
      { reference: 'Daniel 1:1-7', title: 'Contemporáneos en Babilonia', description: 'Daniel y Ezequiel fueron contemporáneos en el exilio; ambos sirvieron a Dios en la corte babilónica.' },
      { reference: 'Jeremías 29:1-14', title: 'Cartas a los Exiliados', description: 'Jeremías escribió a los exiliados en Babilonia, la misma comunidad a la que profetizó Ezequiel.' },
    ],
    thematic: [
      { reference: 'Apocalipsis 4:1-11', title: 'El Trono Celestial', description: 'Juan retoma el lenguaje de la visión del trono de Ezequiel para describir la adoración celestial.' },
      { reference: 'Juan 10:1-16', title: 'El Buen Pastor', description: 'Ezequiel 34 anuncia que Dios mismo pastoreará a su pueblo; Jesús lo cumple al llamarse a sí mismo el Buen Pastor.' },
      { reference: 'Juan 3:1-8', title: 'El Nuevo Nacimiento', description: 'Ezequiel 36:25-27 anuncia agua limpia y espíritu nuevo; Jesús alude a esto al hablar del nacimiento de agua y espíritu.' },
    ],
    prophetic: [
      { reference: 'Apocalipsis 38:1-23', title: 'Gog y Magog', description: 'Apocalipsis 20 retoma la profecía de Ezequiel sobre Gog y Magog en el escenario escatológico final.' },
      { reference: 'Apocalipsis 47:1-12', title: 'El Río de Vida', description: 'El río que fluye del templo en Ezequiel 47 prefigura el río de agua de vida del Apocalipsis 22.' },
    ],
    typological: [
      { reference: 'Hebreos 9:1-10', title: 'El Templo y el Santuario', description: 'El templo visionario de Ezequiel apunta al santuario celestial que Cristo inaugura según Hebreos.' },
      { reference: 'Romanos 8:9-11', title: 'Espíritu Nuevo en el Interior', description: 'Ezequiel 36:27 promete poner el Espíritu en el interior; Pablo ve esta promesa cumplida en la vida del creyente.' },
    ],
    lexical: [
      { reference: 'כָּבוֹד (Kavod - Gloria)', title: 'La Gloria Divina', description: 'Aparece 18 veces en Ezequiel. La gloria de Dios abandona el templo profanado (cap. 10-11) y regresa al futuro (cap. 43).' },
      { reference: 'מֶרְכָּבָה (Merkavah - Carro del Trono)', title: 'El Carro Celestial', description: 'La visión inaugural de Ezequiel (cap. 1) dio origen a la tradición mística judía del "Merkavah" o carro divino.' },
      { reference: 'בֶּן אָדָם (Ben Adam - Hijo del Hombre)', title: 'El Título de Ezequiel', description: 'Dios llama a Ezequiel "hijo de hombre" 93 veces, enfatizando su humanidad frente a la trascendencia divina.' },
    ],
  },

  daniel: {
    historical: [
      { reference: '2 Crónicas 36:5-7', title: 'El Primer Exilio', description: 'Daniel fue llevado a Babilonia en la primera deportación bajo Joacim, contexto histórico de todo su ministerio.' },
      { reference: 'Ezequiel 14:14', title: 'Daniel Mencionado por Ezequiel', description: 'Ezequiel, contemporáneo de Daniel, lo menciona junto a Noé y Job como hombre de excepcional justicia.' },
      { reference: 'Jeremías 25:11-12', title: 'Los 70 Años de Exilio', description: 'Daniel estudia la profecía de Jeremías sobre los 70 años para entender el tiempo del regreso de Israel.' },
    ],
    thematic: [
      { reference: 'Apocalipsis 13:1-10', title: 'La Bestia del Mar', description: 'La bestia de Apocalipsis retoma las cuatro bestias de Daniel 7, aplicándolas al poder imperial perseguidor.' },
      { reference: 'Mateo 24:15', title: 'La Abominación Desoladora', description: 'Jesús cita a Daniel al profetizar sobre el fin, usando su lenguaje apocalíptico como marco de referencia.' },
      { reference: 'Hebreos 11:33-34', title: 'Fe en el Fuego y los Leones', description: 'La fe de Daniel y sus amigos es incluida en el catálogo de héroes de la fe de Hebreos.' },
    ],
    prophetic: [
      { reference: 'Lucas 1:26-33', title: 'El Arcángel Gabriel', description: 'Gabriel anuncia el nacimiento de Jesús a María, el mismo ángel que interpretó visiones a Daniel.' },
      { reference: 'Mateo 26:64', title: 'El Hijo del Hombre en las Nubes', description: 'Jesús ante el Sanedrín cita Daniel 7:13, aplicando a sí mismo la visión del Hijo del Hombre que viene en gloria.' },
    ],
    typological: [
      { reference: '1 Pedro 1:6-7', title: 'Fe Probada como Oro', description: 'La fidelidad de Daniel en el horno y el foso tipifica la fe probada que produce carácter resistente.' },
      { reference: 'Juan 11:25-26', title: 'Resurrección de los Que Duermen', description: 'Daniel 12:2 es la profecía más clara sobre la resurrección en el AT; Jesús la cumple al resucitar a los muertos.' },
    ],
    lexical: [
      { reference: 'בַּר אֱנָשׁ (Bar Enash - Hijo del Hombre)', title: 'El Hijo del Hombre Arameo', description: 'Figura celestial en Daniel 7 a quien se da dominio eterno. Jesús adopta este título como su autodesignación preferida.' },
      { reference: 'מַלְכוּ (Malku - Reino)', title: 'El Reino de Dios', description: 'El tema central de Daniel es el "reino": los reinos humanos pasan, el reino de Dios permanece para siempre.' },
      { reference: 'רָז (Raz - Misterio)', title: 'El Misterio Revelado', description: 'Daniel recibe y revela "razim" (misterios). Pablo usa la misma idea para el misterio del evangelio revelado en Cristo.' },
    ],
  },
};

// ─── Chapter-specific overrides for famous chapters ─────────────────────────

const CHAPTER_OVERRIDES = {
  'genesis/1': [
    { reference: 'Juan 1:1-5', title: 'El Verbo y la Creación', description: 'Juan 1 abre con "En el principio era el Verbo", eco deliberado de Génesis 1:1. Cristo es agente de toda la creación.', type: 'thematic' },
    { reference: 'Hebreos 11:3', title: 'Fe en la Creación ex Nihilo', description: 'Por la fe entendemos que el universo fue formado por la palabra de Dios, no de cosas visibles.', type: 'historical' },
    { reference: 'Colosenses 1:15-17', title: 'Cristo y la Creación', description: 'Todo fue creado por él y para él. El Hijo es antes de todas las cosas, y en él todo subsiste.', type: 'typological' },
    { reference: 'Apocalipsis 21:1-5', title: 'Nueva Creación', description: 'El final de la Biblia responde al inicio con una nueva creación que supera a la primera, sin más muerte ni dolor.', type: 'prophetic' },
    { reference: 'בָּרָא (Bara - Crear de la nada)', title: 'Creación Divina Exclusiva', description: 'Solo Dios es sujeto del verbo bara en el AT. Implica creación desde la nada, poder exclusivo del Creador.', type: 'lexical' },
  ],
  'genesis/3': [
    { reference: 'Apocalipsis 12:9', title: 'La Antigua Serpiente', description: 'La serpiente de Génesis 3 es identificada en Apocalipsis como el diablo, el que engaña al mundo entero.', type: 'historical' },
    { reference: 'Romanos 5:12-21', title: 'Adán y Cristo', description: 'Por un hombre entró el pecado al mundo. Pero donde abundó el pecado, sobreabundó la gracia por Jesucristo.', type: 'thematic' },
    { reference: 'Gálatas 3:13', title: 'Cristo Hecho Maldición', description: 'Cristo nos redimió de la maldición de la ley haciéndose maldición por nosotros, invirtiendo la sentencia de Génesis 3.', type: 'prophetic' },
    { reference: 'Hebreos 2:14-15', title: 'Victoria sobre la Muerte', description: 'Cristo tomó carne para destruir al que tenía el poder de la muerte, liberando a quienes estaban en esclavitud.', type: 'typological' },
    { reference: 'עֵקֶב (Ekev - Talón)', title: '"Te aplastará la cabeza"', description: 'El protoevangelio de Génesis 3:15 usa términos precisos: la simiente de la mujer aplastará la cabeza de la serpiente.', type: 'lexical' },
  ],
  'genesis/12': [
    { reference: 'Hechos 7:1-8', title: 'El Llamado de Abraham', description: 'Esteban resume el llamado de Abram desde Ur y su obediencia como base de toda la historia de Israel.', type: 'historical' },
    { reference: 'Hebreos 11:8-10', title: 'Fe del Peregrino', description: 'Abraham salió sin saber a dónde iba, esperando la ciudad con fundamentos cuyo arquitecto es Dios.', type: 'thematic' },
    { reference: 'Gálatas 3:6-9', title: 'Todas las Naciones Bendecidas', description: 'La promesa de Génesis 12:3 se cumple en Cristo: la bendición de Abraham alcanza a los gentiles por la fe.', type: 'prophetic' },
    { reference: 'Romanos 4:1-5', title: 'Abraham Justificado por Fe', description: 'Pablo usa a Abraham como ejemplo principal de que la justificación siempre fue por fe, no por obras.', type: 'typological' },
    { reference: 'לֶךְ לְךָ (Lech Lecha - Ve tú)', title: 'El Mandato Divino', description: 'Frase idiomática de énfasis: "Ve tú mismo". Implica separación completa e inicio de una nueva identidad.', type: 'lexical' },
  ],
  'psalms/23': [
    { reference: 'Ezequiel 34:11-16', title: 'El Pastor Busca sus Ovejas', description: 'Dios promete ser pastor de Israel, buscando a las perdidas, sanando a las enfermas: fondo del Salmo 23.', type: 'historical' },
    { reference: 'Juan 10:1-16', title: 'Jesús el Buen Pastor', description: 'Jesús aplica el Salmo 23 a sí mismo: "Yo soy el buen pastor. El buen pastor da su vida por las ovejas."', type: 'thematic' },
    { reference: 'Apocalipsis 7:17', title: 'El Cordero Pastor', description: 'En el cielo, el Cordero los pastoreará y los guiará a fuentes de aguas de vida: cumplimiento escatológico del salmo.', type: 'prophetic' },
    { reference: 'Hebreos 13:20-21', title: 'El Gran Pastor de las Ovejas', description: 'El Dios de paz trajo al gran Pastor de las ovejas, Jesucristo, de entre los muertos mediante la sangre del pacto eterno.', type: 'typological' },
    { reference: 'רֹעֶה (Roeh - Pastor)', title: 'Jehová como Pastor', description: 'La imagen del pastor de ovejas era central en el mundo antiguo. Aplicarla a Dios afirma providencia personal e íntima.', type: 'lexical' },
  ],
  'psalms/22': [
    { reference: 'Mateo 27:46', title: '"Dios mío, ¿por qué me has abandonado?"', description: 'Jesús citó la apertura del Salmo 22 desde la cruz, conectando su sufrimiento con la oración del salmista.', type: 'thematic' },
    { reference: 'Mateo 27:35', title: 'Repartieron mis Vestidos', description: 'Los soldados repartieron las vestiduras de Jesús y echaron suertes, cumpliendo literalmente el v.18 del salmo.', type: 'prophetic' },
    { reference: 'Juan 19:24', title: 'Cumplimiento de la Escritura', description: 'Juan especifica que esto se hizo para que se cumpliera la escritura del Salmo 22, conectando profecía y realidad.', type: 'typological' },
    { reference: 'Hebreos 2:12', title: 'Cristo Anuncia el Nombre de Dios', description: 'Hebreos cita el Salmo 22:22 aplicándolo a Cristo, quien anuncia el nombre de Dios en medio de la congregación.', type: 'historical' },
    { reference: 'עָזַב (Azav - Abandonar)', title: '"¿Por qué me has dejado?"', description: 'La apertura del Salmo usa el verbo "abandonar". Cristo lo citó en su idioma arameo desde la cruz: "Eloi, Eloi, lama sabactani".', type: 'lexical' },
  ],
  'john/1': [
    { reference: 'Génesis 1:1-5', title: 'En el Principio', description: 'Juan abre su evangelio con las mismas palabras que Génesis, declarando que Cristo no es creación sino Creador.', type: 'historical' },
    { reference: 'Colosenses 1:15-20', title: 'Cristo la Imagen del Dios Invisible', description: 'Pablo desarrolla la misma teología del prólogo de Juan: Cristo es primogénito de toda la creación.', type: 'thematic' },
    { reference: 'Isaías 40:3-5', title: 'La Voz en el Desierto', description: 'Juan Bautista cumple la profecía de Isaías como el que prepara el camino del Señor.', type: 'prophetic' },
    { reference: 'Hebreos 1:1-3', title: 'El Hijo Hizo los Mundos', description: 'Hebreos abre igual que Juan: Dios habló por el Hijo, por quien también hizo el universo.', type: 'typological' },
    { reference: 'Λόγος (Logos - Verbo)', title: 'El Verbo Eterno y Personal', description: 'Juan usa logos para unir la revelación del AT (dabar divino) con la filosofía griega: Dios se revela como Persona.', type: 'lexical' },
  ],
  'john/3': [
    { reference: 'Números 21:8-9', title: 'La Serpiente de Bronce', description: 'Jesús mismo conecta su crucifixión con la serpiente de bronce: "Como Moisés levantó la serpiente, así debe ser levantado el Hijo del Hombre."', type: 'historical' },
    { reference: 'Ezequiel 36:25-27', title: 'Agua, Espíritu y Corazón Nuevo', description: 'Dios promete en Ezequiel rociar agua limpia y poner su Espíritu dentro. Jesús alude a esto al hablar del nacimiento de agua y Espíritu.', type: 'thematic' },
    { reference: 'Isaías 44:3', title: '"Derramaré mi Espíritu sobre tu Descendencia"', description: 'Promesa del AT que anticipa el nuevo nacimiento: el Espíritu derramado por Dios transforma a las personas.', type: 'prophetic' },
    { reference: '1 Juan 5:1-4', title: 'Nacidos de Dios', description: 'Juan desarrolla en su primera carta el concepto del nuevo nacimiento de Juan 3: todo el que cree ha nacido de Dios.', type: 'typological' },
    { reference: 'ἄνωθεν (Anothen - De nuevo / desde arriba)', title: 'La Ambigüedad Reveladora', description: 'La palabra griega puede significar "otra vez" o "desde arriba". La confusión de Nicodemo es teológica y lingüística.', type: 'lexical' },
  ],
  'matthew/5': [
    { reference: 'Éxodo 20:1-17', title: 'Los Mandamientos del Sinaí', description: 'El Sermón del Monte no cancela la ley del Sinaí sino la profundiza: Jesús es el nuevo Moisés en la nueva montaña.', type: 'historical' },
    { reference: 'Deuteronomio 6:5', title: 'El Gran Mandamiento', description: 'Las bienaventuranzas y el amor al enemigo expresan el amor total a Dios y al prójimo del Shema.', type: 'thematic' },
    { reference: 'Miqueas 6:8', title: 'Justicia, Misericordia y Humildad', description: 'Miqueas resume la ética profética que el Sermón del Monte desarrolla: hacer justicia, amar misericordia, humillarse.', type: 'prophetic' },
    { reference: 'Santiago 2:8-13', title: 'La Ley Real', description: 'Santiago aplica el mandato de amar al prójimo (Mateo 5) a situaciones concretas de discriminación en la comunidad.', type: 'typological' },
    { reference: 'μακάριος (Makarios - Bienaventurado)', title: 'Felicidad Divina', description: 'No es felicidad emocional sino el estado de quien tiene el favor divino. Los dioses griegos eran makarios; ahora lo son los pobres de espíritu.', type: 'lexical' },
  ],
  'matthew/1': [
    { reference: 'Génesis 5:1', title: 'El Libro de las Generaciones', description: 'La genealogía de Mateo usa la misma fórmula de Génesis 5 ("libro de las generaciones"), presentando a Jesús como el nuevo Adán.', type: 'historical' },
    { reference: 'Ruth 4:18-22', title: 'La Genealogía de David', description: 'Boaz, Obed, Isaí y David aparecen tanto en Rut como en la genealogía de Mateo 1, uniendo la historia de gracia.', type: 'thematic' },
    { reference: 'Isaías 7:14', title: 'La Virgen Concebirá', description: 'Mateo cita Isaías 7:14 para el nacimiento virginal: el Emmanuel que nacería de una virgen es ahora Jesús.', type: 'prophetic' },
    { reference: 'Lucas 1:26-38', title: 'El Ángel y María', description: 'Lucas complementa a Mateo con la perspectiva de María al recibir el anuncio del arcángel Gabriel.', type: 'typological' },
    { reference: 'Βίβλος γενέσεως (Biblos geneseos - Libro de la Genealogía)', title: 'Eco de Génesis', description: 'Mateo abre con las mismas palabras griegas del Génesis en la LXX (Septuaginta): presenta a Jesús como nuevo comienzo.', type: 'lexical' },
  ],
  'romans/8': [
    { reference: 'Génesis 3:17-19', title: 'La Creación Sujeta a Vanidad', description: 'Pablo enseña que la creación fue sometida a vanidad por el pecado de Adán; aguarda su liberación junto con los hijos de Dios.', type: 'historical' },
    { reference: 'Juan 16:7-15', title: 'El Consolador que Intercede', description: 'El Espíritu que Jesús prometió es el mismo que intercede por nosotros con gemidos indecibles en Romanos 8.', type: 'thematic' },
    { reference: 'Isaías 65:17', title: 'La Nueva Creación Prometida', description: 'Isaías anuncia los nuevos cielos y la nueva tierra. Pablo ve esa esperanza en la espera de la creación liberada.', type: 'prophetic' },
    { reference: 'Juan 1:12-13', title: 'Hijos de Dios', description: 'El motivo de la adopción como hijos de Dios une el prólogo de Juan con la enseñanza sobre el Espíritu de adopción en Romanos 8.', type: 'typological' },
    { reference: 'υἱοθεσία (Huiothesia - Adopción)', title: 'El Espíritu de Adopción', description: 'Término jurídico romano para adopción legal de un hijo. Pablo lo usa para describir la relación del creyente con el Padre.', type: 'lexical' },
  ],
};

// ─── Utility functions ───────────────────────────────────────────────────────

function getPool(book) {
  return BOOK_POOLS[book] || getGenericPool(book);
}

function getGenericPool(book) {
  const isOT = [
    'leviticus', 'numbers', 'deuteronomy', 'joshua', 'judges', 'ruth',
    '1-samuel', '2-samuel', '1-kings', '2-kings', '1-chronicles', '2-chronicles',
    'ezra', 'nehemiah', 'esther', 'job', 'proverbs', 'ecclesiastes', 'song-of-songs',
    'hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk',
    'zephaniah', 'haggai', 'zechariah', 'malachi', 'lamentations',
  ].includes(book);

  if (isOT) {
    return {
      historical: [
        { reference: 'Hebreos 1:1-2', title: 'Revelación Progresiva', description: 'Dios habló en diversas ocasiones y maneras a los padres por los profetas. Este texto forma parte de esa revelación progresiva.' },
        { reference: 'Hechos 7:1-60', title: 'Historia de Israel', description: 'El discurso de Esteban recorre la historia de Israel en la que este libro se inscribe.' },
        { reference: 'Nehemías 9:1-38', title: 'Confesión Nacional', description: 'Israel confiesa los hechos de la historia de la salvación que incluye los eventos de este libro.' },
      ],
      thematic: [
        { reference: 'Hebreos 11:1-40', title: 'Héroes de la Fe del AT', description: 'El autor de Hebreos honra a los creyentes del Antiguo Testamento que confiaron en las promesas de Dios.' },
        { reference: 'Romanos 15:4', title: 'Escritura para Nuestra Enseñanza', description: 'Lo que fue escrito anteriormente fue escrito para nuestra instrucción, para que tengamos esperanza.' },
        { reference: 'Salmo 119:105', title: 'La Palabra como Lámpara', description: 'El Salterio celebra la ley de Dios como guía para el camino, principio que este libro expresa en su contexto.' },
      ],
      prophetic: [
        { reference: 'Lucas 24:44-47', title: 'Todo lo Escrito en la Ley y los Profetas', description: 'Jesús resucitado enseñó que todo lo escrito en la Ley de Moisés, los Profetas y los Salmos habla de él.' },
        { reference: '1 Pedro 1:10-12', title: 'Los Profetas Investigaban la Gracia', description: 'Los profetas que ministraban la gracia buscaban y preguntaban acerca de esa salvación que ahora se ha revelado.' },
      ],
      typological: [
        { reference: 'Colosenses 2:16-17', title: 'Sombra de lo por Venir', description: 'Las prácticas y eventos del Antiguo Testamento son sombra de los bienes venideros; la realidad es Cristo.' },
        { reference: 'Hebreos 10:1', title: 'La Ley como Sombra', description: 'La ley tiene la sombra de los bienes venideros, no la imagen misma de las cosas.' },
      ],
      lexical: [
        { reference: 'יהוה (YHWH - El Señor)', title: 'El Nombre Divino', description: 'El nombre personal de Dios aparece miles de veces en el AT. Expresa su existencia eterna, fidelidad y relación de pacto.' },
        { reference: 'חֶסֶד (Hesed - Amor Fiel)', title: 'Fidelidad Amorosa', description: 'El amor comprometido de Dios a su pacto. La palabra que más captura la relación de Dios con su pueblo en el AT.' },
        { reference: 'שָׁלוֹם (Shalom - Paz)', title: 'Bienestar Integral', description: 'Más que ausencia de conflicto: bienestar total que abarca salud, prosperidad, relaciones restauradas y comunión con Dios.' },
      ],
    };
  }

  return {
    historical: [
      { reference: 'Hechos 1:8', title: 'La Misión hasta los Confines', description: 'Este libro se enmarca en la misión apostólica que parte de Jerusalén y llega hasta los confines de la tierra.' },
      { reference: 'Efesios 1:3-14', title: 'El Propósito Eterno', description: 'El plan de Dios revelado en Cristo abarca todas las épocas y da marco teológico a los escritos del NT.' },
    ],
    thematic: [
      { reference: 'Juan 14:26', title: 'El Espíritu Recuerda Todo', description: 'El Espíritu Santo que guiaría a los apóstoles a toda verdad es el inspirador de los escritos apostólicos.' },
      { reference: 'Hebreos 4:12', title: 'La Palabra Viva', description: 'La Palabra de Dios es viva, eficaz y más penetrante. Estos textos participan de esa naturaleza reveladora.' },
      { reference: '2 Timoteo 3:16-17', title: 'Toda Escritura es Útil', description: 'Pablo afirma que toda escritura inspirada sirve para enseñar, redargüir, corregir e instruir en justicia.' },
    ],
    prophetic: [
      { reference: 'Lucas 24:44-47', title: 'Cumplimiento de Todo lo Escrito', description: 'Jesús resucitado enseñó que los escritos sagrados hablan de él y de la misión de sus testigos.' },
      { reference: 'Apocalipsis 22:18-20', title: 'La Palabra Completa', description: 'El cierre del canon bíblico apunta a la plenitud de la revelación divina culminada en Cristo.' },
    ],
    typological: [
      { reference: 'Hebreos 1:1-2', title: 'Revelación Final en el Hijo', description: 'Los escritos apostólicos representan la revelación definitiva de Dios que no estaba disponible en el AT.' },
    ],
    lexical: [
      { reference: 'Χριστός (Christos - Cristo/Ungido)', title: 'El Ungido de Dios', description: 'El título central del NT. Es traducción del hebreo "Mashiaj" (Mesías). Jesús es el ungido esperado.' },
      { reference: 'Πνεῦμα (Pneuma - Espíritu)', title: 'El Espíritu de Dios', description: 'La presencia activa de Dios en la nueva era. Promesa del AT, realidad del NT.' },
      { reference: 'Ἀγάπη (Agape - Amor)', title: 'El Amor de Decisión', description: 'El amor cristiano no es sentimiento sino decisión de buscar el bien del otro, base de toda la ética del NT.' },
    ],
  };
}

function buildConnections(book, chapter) {
  const key = `${book}/${chapter}`;
  if (CHAPTER_OVERRIDES[key]) {
    return CHAPTER_OVERRIDES[key];
  }

  const pool = getPool(book);
  const types = ['historical', 'thematic', 'prophetic', 'typological', 'lexical'];
  const result = [];

  for (const type of types) {
    const items = pool[type] || [];
    if (items.length === 0) continue;
    // Deterministic selection based on chapter number to get variety
    const picked = items[chapter % items.length];
    result.push({ ...picked, type });
  }

  return result;
}

// ─── Main ────────────────────────────────────────────────────────────────────

const BOOK_CHAPTERS = {
  genesis: 50, exodus: 40, leviticus: 27, numbers: 36, deuteronomy: 34,
  joshua: 24, judges: 21, ruth: 4, '1-samuel': 31, '2-samuel': 24,
  '1-kings': 22, '2-kings': 25, '1-chronicles': 29, '2-chronicles': 36,
  ezra: 10, nehemiah: 13, esther: 10, job: 42, psalms: 150, proverbs: 31,
  ecclesiastes: 12, 'song-of-songs': 8, isaiah: 66, jeremiah: 52,
  lamentations: 5, ezekiel: 48, daniel: 12, hosea: 14, joel: 3, amos: 9,
  obadiah: 1, jonah: 4, micah: 7, nahum: 3, habakkuk: 3, zephaniah: 3,
  haggai: 2, zechariah: 14, malachi: 4, matthew: 28, mark: 16, luke: 24,
  john: 21, acts: 28, romans: 16, '1-corinthians': 16, '2-corinthians': 13,
  galatians: 6, ephesians: 6, philippians: 4, colossians: 4,
  '1-thessalonians': 5, '2-thessalonians': 3, '1-timothy': 6, '2-timothy': 4,
  titus: 3, philemon: 1, hebrews: 13, james: 5, '1-peter': 5, '2-peter': 3,
  '1-john': 5, '2-john': 1, '3-john': 1, jude: 1, revelation: 22,
};

async function main() {
  const outRoot = path.join(__dirname, '../data/bible/connections');
  await fs.mkdir(outRoot, { recursive: true });

  let total = 0;
  const bookSlugs = Object.keys(BOOK_CHAPTERS);

  for (const book of bookSlugs) {
    const chapCount = BOOK_CHAPTERS[book];
    const bookDir = path.join(outRoot, book);
    await fs.mkdir(bookDir, { recursive: true });

    for (let ch = 1; ch <= chapCount; ch++) {
      const connections = buildConnections(book, ch);
      await fs.writeFile(
        path.join(bookDir, `${ch}.json`),
        JSON.stringify(connections, null, 2),
        'utf8'
      );
      total++;
    }
    console.log(`✅ ${book} (${chapCount} chapters)`);
  }

  console.log(`\n✅ Done — ${total} chapter files written to data/bible/connections/`);
}

main().catch((err) => {
  console.error('❌', err);
  process.exitCode = 1;
});
