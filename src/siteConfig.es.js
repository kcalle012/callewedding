// Spanish version of siteConfig.js
// It spreads the English config so images, URLs, dates, map embeds and feature flags stay
// in one place (siteConfig.js). Only the translatable text is overridden here.
import en from './siteConfig';

const es = {
  ...en,

  features: {
    homepage: { ...en.features.homepage, label: 'Inicio' },
    ourStory: { ...en.features.ourStory, label: 'Nuestra Historia' },
    events: { ...en.features.events, label: 'Eventos y RSVP' },
    photoGallery: { ...en.features.photoGallery, label: 'Galería de Fotos' },
    uploadPhotos: { ...en.features.uploadPhotos, label: 'Subir Fotos' },
    blessings: { ...en.features.blessings, label: 'Bendiciones' },
    weddingParty: { ...en.features.weddingParty, label: 'Cortejo Nupcial' },
    registry: { ...en.features.registry, label: 'Lista de Regalos' },
    travel: { ...en.features.travel, label: 'Viaje y Hospedaje' },
    faq: { ...en.features.faq, label: 'Preguntas Frecuentes' },
    timeline: { ...en.features.timeline, label: 'Cronología' },
  },

  homepage: {
    ...en.homepage,
    title: '¡Bienvenidos a Nuestra Página de Boda!',
    subtitle:
      'Estamos muy emocionados de compartir nuestro día especial contigo. ¡Captura y comparte aquí tus momentos favoritos de nuestra boda!',
    ctaButton: 'Subir Fotos',
  },

  ourStory: {
    ...en.ourStory,
    partner1Story: {
      ...en.ourStory.partner1Story,
      name: 'La Historia de Kevin',
      story: `Kevin nació en Newark, NJ y creció principalmente en Belleville.
                Su familia está formada por su padre (Juan Calle), su madre (Diana Calle),
                su hermano (Ryan Calle) y su hermana (Camila Calle).`,
    },
    partner2Story: {
      ...en.ourStory.partner2Story,
      name: 'La Historia de Gabriela',
      story: `Gabriela nació en Newark, NJ y creció principalmente en Newark. Su familia está formada por su padre (Cesar Herrera),
          su madre (Ruth Herrera), sus hermanos (Cesar "Jr" Herrera y Daniel Herrera) y su hermana (Adriana Herrera).`,
    },
    howWeMet: {
      ...en.ourStory.howWeMet,
      title: 'Cómo Nos Conocimos',
      story: `La historia de nuestras familias se remonta a Ecuador, donde nuestros dos padres crecieron en Cuenca.
                Desde entonces, ambos emigraron a los Estados Unidos y formaron sus familias. Fue
                a través de la iglesia que nuestras familias se encontraron, y desde que tenemos memoria
                hemos estado presentes en la vida del otro, desde la escuela primaria.`,
    },
    proposal: {
      ...en.ourStory.proposal,
      title: 'La Propuesta',
      story: `Nos comprometimos en noviembre de 2025, después de salir a pasar el día en la ciudad de Nueva York. De regreso en casa, amigos y
          familiares ayudaron a preparar la propuesta. Después de un día increíble explorando la ciudad y terminando con una cena,
          ¡hubo una sorpresa más! Kevin le propuso matrimonio, y nuestras familias se unieron poco después para abrazarnos y celebrar el momento.
          Desde entonces, hemos esperado con ilusión construir nuestra vida juntos.`,
    },
    memories: {
      ...en.ourStory.memories,
      intro: 'Algunos momentos especiales de nuestro camino juntos.',
    },
    milestones: [
      {
        date: '2016-12-25',
        title: '¡Lo hicimos oficial!',
        description: '¡Hicimos oficial nuestra relación en Disney, en Florida!',
      },
      {
        date: '2025-11-08',
        title: 'Compromiso',
        description: '¡Ella dijo que sí!',
      },
      {
        date: '2026-01-13',
        title: '¡Nos graduamos de la universidad!',
        description: '¡Tuvimos la fortuna de compartir nuestra graduación el mismo día!',
      },
      {
        date: '2027-06-19',
        title: 'Matrimonio',
        description: '¡Esperamos compartir este día tan especial contigo!',
      },
    ],
  },

  events: {
    ...en.events,
    title: 'Celebra con Nosotros',
    subtitle: 'Nos llena de alegría que nos acompañes en estos momentos tan especiales.',
    events: [
      {
        ...en.events.events[0],
        name: 'Misa de Boda',
        dressCode: 'Formal',
        description: 'Acompáñanos en nuestra misa y ceremonia de boda',
      },
      {
        ...en.events.events[1],
        name: 'Recepción',
        dressCode: 'Formal',
        description: 'Recepción principal de la boda',
      },
    ],
    accommodationOptions: [
      { value: 'Morning', label: 'Mañana (9 AM - 12 PM)' },
      { value: 'Afternoon', label: 'Tarde (12 PM - 4 PM)' },
      { value: 'Evening', label: 'Atardecer (4 PM - 8 PM)' },
      { value: 'Night', label: 'Noche (después de las 8 PM)' },
    ],
  },

  photoGallery: {
    ...en.photoGallery,
    title: 'Nuestra Galería de Fotos',
    subtitle: 'Recuerdos capturados de nuestro día especial',
  },

  blessings: {
    ...en.blessings,
    title: 'Déjanos Tu Bendición',
    subtitle:
      'Tus bendiciones significan el mundo para nosotros. Comparte tus pensamientos, oraciones y palabras de cariño al comenzar esta nueva etapa juntos.',
  },

  uploadPhotos: {
    ...en.uploadPhotos,
    title: 'Sube Tus Fotos',
    subtitle: '¡Comparte tus momentos favoritos de nuestro día especial!',
  },

  weddingParty: {
    ...en.weddingParty,
    title: 'Nuestro Cortejo Nupcial',
    subtitle: 'Conoce a las personas increíbles que nos acompañan',
    bridesmaids: [
      {
        ...en.weddingParty.bridesmaids[0],
        role: 'Dama de Honor Principal',
        bio: `Adriana, o Nana, es la hermana menor de Gabi, con dos años de diferencia entre ellas.
              A lo largo de los años, han compartido muchos gustos, desde las muñecas hasta One Direction
              y sus carreras. Al crecer lado a lado, han compartido incontables recuerdos, risas y logros,
              haciendo de su hermandad un dulce y constante recordatorio de que, sin importar a dónde las
              lleve la vida, siempre se tendrán la una a la otra.`,
      },
      {
        ...en.weddingParty.bridesmaids[1],
        role: 'Dama de Honor',
        bio: `Camila es la hermana menor de Kevin y como una segunda hermanita para Gabi. Como las familias
              Herrera y Calle crecieron juntas en la iglesia, Gabi ha visto a Cami pasar de ser la niña con
              tacones a ser una estudiante universitaria. Gabi no solo está orgullosa de ver a la joven brillante
              e independiente que es hoy, sino que también espera con ilusión llamar a Camila su cuñada, aunque
              Camila nunca necesitó ese título para ser considerada una hermanita para Gabi.`,
      },
      {
        ...en.weddingParty.bridesmaids[2],
        role: 'Dama de Honor',
        bio: `Sarah es amiga de Gabi de la universidad, y se conocieron a través de Kevin. El primer día que
              se conocieron, Sarah le preguntó a Gabi si quería un kebab y procedió a abrir su mochila para
              ofrecerle uno. Ese día quedó grabado en la mente de Gabi como uno de los encuentros más
              graciosos y memorables que ha tenido. Su amistad es un caso clásico de "la extrovertida adopta
              a la introvertida": Sarah hace planes espontáneos y Gabi siempre está feliz de acompañarla.`,
      },
      {
        ...en.weddingParty.bridesmaids[3],
        role: 'Dama de Honor',
        bio: `Bowie es amiga de Gabi de la universidad, y se conocieron a través de Kevin y Sarah. Se conocieron
              cuando Gabi se unió al grupo de amigos universitarios de Kevin en un Chili's cerca de MSU, y desde
              entonces han sido amigas. No pasó mucho tiempo antes de que Sarah, Bowie y Gabi se convirtieran en
              su propio trío, especialmente porque sus parejas también eran muy amigos. Ya sea una salida de
              chicas o una cita triple, nunca faltan las risas (ni la comida) cuando están juntas.`,
      },
      {
        ...en.weddingParty.bridesmaids[4],
        role: 'Dama de Honor',
        bio: `Karizma y Gabi se conocieron como compañeras de trabajo en 2022, compartieron salones de clase
              durante tres años y luego se hicieron amigas. Irónicamente, ambas son personas bastante
              introvertidas, así que no es raro que pasen un tiempo sin hablar y luego retomen la conversación
              justo donde la dejaron, como si no hubiera pasado el tiempo.`,
      },
      {
        ...en.weddingParty.bridesmaids[5],
        role: 'Dama de Honor',
        bio: `Jennifer, o Jenny, ha sido parte de la vida de Gabi desde hace mucho tiempo, creciendo junto a ella
              y a Nana. Su papá fue el primer entrenador de fútbol de Gabi, mientras que Jenny fue la primera
              compañera de equipo de Nana. Ver a Jenny y a Nana crecer y alcanzar grandes logros juntas ha sido
              agridulce, lo que hace aún más especial tenerlas a ambas al lado de Gabi en el gran día.`,
      },
    ],
    groomsmen: [
      {
        ...en.weddingParty.groomsmen[0],
        role: 'Padrino Principal',
        bio: `Ryan, o Santi como le decimos con cariño, es cinco años menor que Kevin. Desde pequeños,
              siempre jugaron fútbol y música juntos, e incluso compartieron habitación por mucho tiempo.
              Aunque ha habido momentos difíciles, su hermandad ha superado todo lo que la vida les ha puesto
              en el camino, y pase lo que pase, saben que pueden contar y apoyarse el uno en el otro.
              Kevin está muy orgulloso de él, pues tiene la meta de convertirse en cirujano, y si hay alguien
              inteligente, decidido y enfocado en sus metas para lograr estos grandes sueños, Kevin sabe que es Santi.`,
      },
      {
        ...en.weddingParty.groomsmen[1],
        role: 'Padrino',
        bio: `Técnicamente, Emilio es primo del papá de Kevin, pero Kevin siempre lo ha considerado más que un primo,
              más bien como un hermano. Aunque solía llorar para que su mamá fuera a recogerlo de las pijamadas,
              ha crecido para convertirse en una persona brillante, compasiva y confiable. Aunque Emilio es menor
              que Kevin, junto con Santi, Kevin y las apariciones ocasionales de Alan, han compartido muchos recuerdos.`,
      },
      {
        ...en.weddingParty.groomsmen[2],
        role: 'Padrino',
        bio: `Si fuera por Erick, él sería quien usaría el vestido de novia (es broma, Erick). Uno de los primeros
              recuerdos que Kevin tiene de Erick es en el funeral de su papá, donde la mamá de Erick le pidió a Kevin
              que por favor cuidara de Erick. Aunque al principio no se llevaban bien, hoy Erick y Kevin se motivan
              mutuamente a ser mejores y más fuertes, y se exigen cuentas el uno al otro. Erick aspira a convertirse
              en abogado, y al ver el crecimiento de la persona en la que Erick se ha convertido, Kevin sabe que
              puede lograrlo.`,
      },
      {
        ...en.weddingParty.groomsmen[3],
        role: 'Padrino',
        bio: `Kevin realmente no pensaba que haría muchos amigos en la universidad y no conectó con nadie hasta su
              penúltimo año. Eventualmente, Criss (por una extraña coincidencia) terminó tomando la mayoría de las
              clases con Kevin porque ambos estudiaban Ciencias de la Computación. Al principio se unieron por su amor
              a los datos curiosos y a la comida, pero por otra extraña coincidencia, también terminaron en el mismo
              equipo en IBM. Kevin aprecia la amistad y los recuerdos y logros que han compartido juntos, y espera
              compartir muchos más.`,
      },
      {
        ...en.weddingParty.groomsmen[4],
        role: 'Padrino',
        bio: `Cristian le presentó a Norke a Kevin, pero la primera vez que realmente salieron fue para comer
              soul food. Debió haber algo en esa comida, porque desde entonces, Norke y Kevin han compartido una gran
              amistad, tanto entre ellos como dentro del grupo de amigos de Ciencias de la Computación de MSU. Hay
              muchas cosas que Kevin puede decir sobre Norke, pero lo primero que viene a su mente es lo genial que
              es conversar con él sobre cualquier cosa, tanto seria como no tan seria.`,
      },
      {
        ...en.weddingParty.groomsmen[5],
        role: 'Padrino',
        bio: `Logisan, o Logi, ha sido uno de los mejores amigos de Kevin desde el séptimo grado en St. Benedict's Prep.
              Aunque la vida después de graduarse fue una locura, su amistad ha resistido el paso del tiempo. Aunque
              no hablan todos los días, cada vez que se juntan retoman todo como en sus días en St. Benedict's. Logi
              siempre ha sido alguien a quien Kevin puede llamar para hablar de cualquier cosa que esté pasando en sus
              vidas, y recientemente, Kevin ha estado cargando a Logi como su compañero de scramble en el golf ;)`,
      },
    ],
  },

  registry: {
    ...en.registry,
    title: 'Lista de Regalos',
    subtitle: 'Tu presencia es el mejor regalo, pero si deseas honrarnos con algo especial...',
    registries: [
      {
        ...en.registry.registries[0],
        description: 'Nuestra lista de Amazon',
      },
    ],
    cashFunds: [
      {
        ...en.registry.cashFunds[0],
        name: 'El Fondo de los Recién Casados',
        description: 'Ayúdanos a crear recuerdos inolvidables',
      },
    ],
    thankYouMessage: '¡Gracias por tus generosos regalos!',
  },

  travel: {
    ...en.travel,
    title: 'Viaje y Hospedaje',
    subtitle: 'Todo lo que necesitas saber para llegar y hospedarte',
  },

  faq: {
    ...en.faq,
    title: 'Preguntas Frecuentes',
    subtitle: 'Todo lo que necesitas saber',
    questions: [
      {
        title: '¿Qué debo ponerme?',
        content: 'Se solicita vestimenta formal. Por favor evita el blanco y el azul.',
      },
      {
        title: '¿Puedo llevar un acompañante?',
        content:
          'Tus acompañantes están incluidos en la sección de RSVP de este sitio. Simplemente marca a los acompañantes que quieras llevar, si tienes esa opción.',
      },
      {
        title: '¿Habrá estacionamiento?',
        content: 'Sí, hay estacionamiento gratuito en el lugar.',
      },
      {
        title: '¿A qué hora debo llegar?',
        content: 'Por favor llega de 15 a 30 minutos antes de que comience la ceremonia.',
      },
      {
        title: '¿Se permiten niños?',
        content: 'Aunque amamos a los más pequeños, esta será una celebración solo para adultos.',
      },
      {
        title: '¿Qué hay de las restricciones dietéticas?',
        content: 'Por favor indícanos cualquier restricción dietética o alergia en el formulario de confirmación (RSVP) para que podamos atenderte.',
      },
    ],
  },

  timeline: {
    ...en.timeline,
    title: 'Nuestro Camino',
    subtitle: 'Momentos importantes de nuestra relación',
    items: [
      {
        ...en.timeline.items[0],
        title: 'Oficial',
        description: '¡Lo hicimos oficial!',
      },
      {
        ...en.timeline.items[1],
        title: 'Compromiso',
        description: '¡Ella dijo que sí! ¡Nos casamos!',
      },
    ],
    planningItems: [
      {
        ...en.timeline.planningItems[0],
        title: 'Comenzamos a Planificar',
        description: 'Comenzamos el camino de planificar nuestra boda',
      },
      {
        ...en.timeline.planningItems[1],
        title: 'Lugar Reservado',
        description: 'Encontramos y reservamos el lugar de nuestros sueños',
      },
      {
        ...en.timeline.planningItems[2],
        title: 'Proveedores Seleccionados',
        description: 'Fotógrafo, banquetero y florista confirmados',
      },
      {
        ...en.timeline.planningItems[3],
        title: 'Invitaciones Enviadas',
        description: 'Se enviaron los avisos y las invitaciones a todos los invitados',
      },
    ],
  },

  footer: {
    ...en.footer,
    tagline: 'El verdadero amor es la mayor aventura. ¡Gracias por ser parte de nuestro camino!',
  },

  navigation: {
    blessingsLabel: 'Bendiciones',
    ourStoryLabel: 'Nuestra Historia',
    eventsLabel: 'Eventos',
    galleryLabel: 'Galería',
    uploadLabel: 'Subir',
    partyLabel: 'Cortejo Nupcial',
    registryLabel: 'Regalos',
    travelLabel: 'Viaje',
    faqLabel: 'Preguntas',
    timelineLabel: 'Cronología',
  },

  app: {
    ...en.app,
    description: 'Un hermoso sitio web de boda para compartir nuestro día especial',
  },
};

export default es;
