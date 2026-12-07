export const QUERY_KEYS = {
  restaurants: ['restaurants'] as const,
  restaurant: (id: string) => ['restaurants', id] as const,
  restaurantBySlug: (slug: string) => ['restaurants', 'slug', slug] as const,

  categories: (restaurantId: string) => ['categories', restaurantId] as const,
  category: (id: string) => ['categories', id] as const,

  products: (restaurantId: string) => ['products', restaurantId] as const,
  product: (id: string) => ['products', id] as const,

  orders: (restaurantId: string) => ['orders', restaurantId] as const,
  order: (id: string) => ['orders', id] as const,
  orderEvents: (restaurantId: string, orderId: string) => ['order-events', restaurantId, orderId] as const,

  orderStatuses: (restaurantId: string) => ['order-statuses', restaurantId] as const,

  adicionales: (restaurantId: string) => ['adicionales', restaurantId] as const,

  deliveryZones: (restaurantId: string) => ['deliveryZones', restaurantId] as const,

  domiciliarios: (restaurantId: string) => ['domiciliarios', restaurantId] as const,

  mesas: (restaurantId: string) => ['mesas', restaurantId] as const,

  printer: (restaurantId: string) => ['printer', restaurantId] as const,

  promotions: (restaurantId: string) => ['promotions', restaurantId] as const,

  cashSessions: (restaurantId: string) => ['cash-sessions', restaurantId] as const,

  leads: ['leads'] as const,

  plans: ['plans'] as const,
  plan: (id: string) => ['plans', id] as const,
  subscriptionPayments: (restaurantId: string) => ['subscription-payments', restaurantId] as const,
  subscriptionPaymentsAll: ['subscription-payments', '_all'] as const,

  restaurantCategories: ['restaurant-categories'] as const,
  restaurantCategory: (id: string) => ['restaurant-categories', id] as const,

  waConfig: (restaurantId: string) => ['waConfig', restaurantId] as const,
  waTemplates: (restaurantId: string) => ['waTemplates', restaurantId] as const,
} as const;
