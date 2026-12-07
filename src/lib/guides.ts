type GuideStop = {
  title: string;
  placeId?: string;
  address: string;
  time: string;
  duration: string;
  directions: string;
  mode?: 'walking' | 'driving';
  description: string;
  hours: string;
  price: string;
  source: { label: string; url: string };
};

type Guide = {
  id: string;
  title: string;
  summary: string;
  types: string[];
  zone: string;
  cover: string;
  date?: string;
  eventId?: string;
  weekdays?: number[];
  duration: string;
  start: string;
  arrival: string;
  when: string;
  admission: number;
  price: string;
  consumption?: number;
  food: string;
  transport: string;
  alternative: string;
  stops: GuideStop[];
};

const sanFrancisco = 'Estación San Francisco, Metro de Quito';
const metroFare = 'USD 0,45 por persona por trayecto sencillo en Metro. Entre las paradas el recorrido es a pie.';

export const guideChecked = '2026-12-06';

export const guides: Guide[] = [
  {
    id: 'dos-museos-en-el-centro-historico',
    title: 'Dos museos y el Arco de la Reina',
    summary: 'Recorre el antiguo Hospital San Juan de Dios y cruza la calle para conocer el arte del Carmen Alto.',
    types: ['museos'],
    zone: 'Centro Histórico',
    cover: 'museo-de-la-ciudad',
    weekdays: [0, 3, 4, 5, 6],
    duration: '2 h 30 min aprox.',
    start: sanFrancisco,
    arrival: 'Toma la línea 1 hasta San Francisco y sal hacia la plaza. Desde ahí empieza la ruta a pie.',
    when: 'Miércoles a domingo, desde las 11:00. Confirma si hay cambios por feriados.',
    admission: 8,
    price: 'Referencia de USD 8 por adulto ecuatoriano para ambas entradas. Revisa las tarifas diferenciadas.',
    food: 'Comida opcional. Consulta la carta del lugar que elijas para la pausa.',
    transport: metroFare,
    alternative: 'Si alguno cierra, sigue a pie hasta La Ronda por la calle Juan de Dios Morales. El paseo por la calle es gratuito.',
    stops: [
      {
        title: 'Museo de la Ciudad', placeId: 'museo-de-la-ciudad', address: 'García Moreno S1-47 y Rocafuerte', time: '11:00', duration: '75 min',
        directions: 'Desde la Plaza de San Francisco, ve por Cuenca hacia Rocafuerte y sigue hasta García Moreno. Calcula 5–10 min a pie.', mode: 'walking',
        description: 'Empieza por la exposición sobre la historia social de Quito. Reserva unos minutos para recorrer los patios del antiguo hospital.',
        hours: 'El recorrido propone las 11:00 en días de apertura comunes a los dos museos. Revisa el cierre del día en la fuente.',
        price: 'USD 4 para adultos ecuatorianos. Hay tarifas diferenciadas y entradas gratuitas según la categoría de visitante.',
        source: { label: 'Horarios y tarifas del museo', url: 'https://museosquito.gob.ec/espacios/museo-de-la-ciudad/' },
      },
      {
        title: 'Museo del Carmen Alto', placeId: 'museo-del-carmen-alto', address: 'García Moreno y Rocafuerte, frente al Arco de la Reina', time: '12:20', duration: '60 min',
        directions: 'Al salir del Museo de la Ciudad, cruza García Moreno hacia el antiguo monasterio. Calcula 2–5 min a pie.', mode: 'walking',
        description: 'Recorre los patios y las salas dedicadas al arte religioso y a la vida conventual de las Carmelitas Descalzas.',
        hours: 'La tienda oficial publica franjas de 09:30–17:30 o de 11:00–19:00 según el día. Puedes consultar o comprar la entrada en línea.',
        price: 'Hasta USD 4 según el tipo de entrada en la tienda oficial.',
        source: { label: 'Horarios, reservas y entradas', url: 'https://tienda.fundacionmuseosquito.gob.ec/producto/museo-del-carmen-alto/' },
      },
    ],
  },
  {
    id: 'cafe-y-paseo-de-plaza-grande-a-la-ronda',
    title: 'Café y paseo de Plaza Grande a La Ronda',
    summary: 'Haz una pausa frente a Plaza Grande y baja por el Centro Histórico hasta la calle de La Ronda.',
    types: ['cafeterias', 'turismo'],
    zone: 'Centro Histórico',
    cover: 'plaza-grande',
    duration: '1 h 45 min aprox.',
    start: sanFrancisco,
    arrival: 'Toma la línea 1 hasta San Francisco. Sal a la plaza y continúa a pie hacia Plaza Grande.',
    when: 'Por la tarde. Confirma el horario del café y de los locales que quieras visitar en La Ronda.',
    admission: 0,
    price: 'Paseo sin entrada. El café se paga aparte.',
    consumption: 15,
    food: 'Presupuesta unos USD 15 por persona para café y postre. Es un estimado de la guía. Consulta la carta del hotel para el precio del día.',
    transport: metroFare,
    alternative: 'Si el café está cerrado, comienza directamente en Plaza Grande. Puedes buscar otra pausa en los locales abiertos de La Ronda.',
    stops: [
      {
        title: 'Café Plaza Grande', placeId: 'cafe-plaza-grande', address: 'García Moreno N5-16 y Chile', time: '15:00', duration: '45 min',
        directions: 'Desde San Francisco, toma Sucre hasta García Moreno. Continúa hacia la Plaza de la Independencia, hasta la esquina con Chile. Calcula 5–10 min a pie.', mode: 'walking',
        description: 'Pide una mesa con vista a la plaza y mira la carta de cafés y postres. Al salir, recorre el perímetro de Plaza Grande.',
        hours: 'Sugiero las 15:00. Confirma el horario o la disponibilidad con el hotel.',
        price: 'Consumo según carta.',
        source: { label: 'Carta y contacto de Café Plaza Grande', url: 'https://www.plazagrandequito.com/cafe-plaza-grande' },
      },
      {
        title: 'La Ronda', placeId: 'la-ronda', address: 'Calle Juan de Dios Morales, acceso por la calle Venezuela', time: '16:00', duration: '40 min',
        directions: 'Desde Plaza Grande, sigue por Venezuela hacia el sur hasta la calle Morales. Calcula 10–15 min a pie desde el café.', mode: 'walking',
        description: 'Pasea por la calle Morales y asómate a los talleres artesanales y locales que estén abiertos.',
        hours: 'El paseo es por espacio público. Cada local tiene su propio horario.',
        price: 'Gratis para recorrer la calle.',
        source: { label: 'La Ronda en Visit Quito', url: 'https://visitquito.ec/es/rutas-de-la-ciudad/' },
      },
    ],
  },
  {
    id: 'paseo-y-concierto-de-navidad',
    title: 'La Carolina y Concierto de Navidad',
    summary: 'Empieza con un paseo por el parque y termina con villancicos en vivo en la Casa de la Música.',
    types: ['eventos', 'turismo'],
    zone: 'Centro norte',
    cover: 'casamusica-concierto-de-navidad-2026',
    date: '2026-12-12',
    eventId: 'casamusica-concierto-de-navidad-2026',
    duration: '2 h antes de la función, más el concierto',
    start: 'Estación La Carolina, Metro de Quito',
    arrival: 'Toma la línea 1 hasta La Carolina. Ubica la avenida Amazonas para entrar al parque.',
    when: 'Sábado 12 de diciembre de 2026. Concierto a las 19:00.',
    admission: 41.75,
    price: 'USD 31,75 o USD 41,75 por persona, según la butaca. Incluye el cargo de servicio publicado.',
    food: 'Consumo opcional. Reserva un presupuesto aparte si paras a comer antes del concierto.',
    transport: 'Metro desde USD 0,45 por trayecto sencillo. Presupuesta aparte el taxi o vehículo de aplicación entre el parque y la sala según la tarifa del momento.',
    alternative: 'Si llueve, puedes saltarte el parque e ir directamente a la Casa de la Música. Si ya se agotaron las entradas, consulta otras funciones en la Agenda.',
    stops: [
      {
        title: 'Parque La Carolina', address: 'Av. Amazonas, sector del pasaje Rumipamba', time: '17:00', duration: '45 min',
        directions: 'Desde la estación La Carolina, dirígete al parque por la avenida Amazonas. Calcula 5–10 min hasta el punto de inicio del paseo.', mode: 'walking',
        description: 'Camina por los senderos hacia la laguna. Usa la avenida Amazonas como referencia para salir y pedir el traslado.',
        hours: 'Paseo propuesto a las 17:00 por los senderos del parque.',
        price: 'Ingreso al parque sin costo. Los servicios del parque se pagan aparte.',
        source: { label: 'Parques metropolitanos en Quito Informa', url: 'https://quitoinforma.quito.gob.ec/2025/05/22/naturaleza-deporte-senderos-y-diversion-lo-esperan-este-feriado-en-los-parques-metropolitanos/' },
      },
      {
        title: 'Casa de la Música', address: 'Valderrama N32-307 y av. Mariana de Jesús', time: '19:00', duration: 'Duración por confirmar',
        directions: 'Sal del parque con unos 45–60 min de margen. El tramo en vehículo puede tomar 15–30 min según el tráfico. Indica la subida al Hospital Metropolitano y apunta a llegar a las 18:30.', mode: 'driving',
        description: 'Escucha villancicos y clásicos navideños con Los Pibes Trujillo, Karla Kanora y otros artistas invitados.',
        hours: 'Sábado 12 de diciembre a las 19:00. Revisa la disponibilidad en la boletería oficial.',
        price: 'Platea alta USD 31,75. Platea baja USD 41,75. Valores con cargo de servicio.',
        source: { label: 'Boletería oficial del concierto', url: 'https://boletos.casadelamusica.ec/ev/concierto-de-navidad' },
      },
    ],
  },
];
