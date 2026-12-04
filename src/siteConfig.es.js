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
      story: `La historia de nuestras familias se remonta a Ecuador, donde nuestros padres crecieron en Cuenca.
                Después, ambos emigraron a los Estados Unidos y formaron sus familias. Fue
                a través de la iglesia que nuestras familias se encontraron, y desde que tenemos memoria
                hemos estado presentes en la vida del otro desde la escuela primaria.`,
    },
    proposal: {
      ...en.ourStory.proposal,
      title: 'La Propuesta',
      story: `Nos comprometimos en noviembre de 2025, cuando salimos a pasar el día en la ciudad de Nueva York. De regreso en casa, amigos y
          familiares ayudaron a preparar la propuesta. Después de un día increíble explorando la ciudad y terminando con una cena,
          ¡hubo una sorpresa más! Kevin le propuso matrimonio, y nuestras familias se unieron poco después para abrazarnos y celebrar el momento.
          Desde entonces hemos esperado con ilusión construir nuestra vida juntos.`,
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
        bio: 'Breve biografía de esta persona',
      },
      {
        ...en.weddingParty.bridesmaids[1],
        name: 'Dama de Honor 2',
        role: 'Dama de Honor',
        bio: 'Breve biografía de esta persona',
      },
    ],
    groomsmen: [
      {
        ...en.weddingParty.groomsmen[0],
        role: 'Padrino Principal',
        bio: 'Ryan, o Santi como le decimos con cariño, le lleva cinco años a Kevin. Desde pequeños, siempre jugaron fútbol y música juntos.',
      },
      {
        ...en.weddingParty.groomsmen[1],
        name: 'Padrino 2',
        role: 'Padrino',
        bio: 'Breve biografía de esta persona',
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
