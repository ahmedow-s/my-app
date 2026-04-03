import { ReactNode, createContext, useContext, useMemo, useState } from 'react';

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  tags?: string[];
  spicy?: boolean;
  vegetarian?: boolean;
  available: boolean;
};

type CartLine = {
  itemId: string;
  quantity: number;
  note?: string;
};

type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';

type Order = {
  id: string;
  tableCode: string;
  items: CartLine[];
  status: OrderStatus;
  createdAt: string;
  note?: string;
  total: number;
};

type ManagerState = {
  loggedIn: boolean;
  name: string;
};

type CafeContextShape = {
  menu: MenuItem[];
  cart: CartLine[];
  tableCode: string;
  orders: Order[];
  manager: ManagerState;
  cartTotal: number;
  tableOrders: Order[];
  setTableCode: (code: string) => void;
  addToCart: (itemId: string) => void;
  updateCartItem: (itemId: string, quantity: number, note?: string) => void;
  clearCart: () => void;
  placeOrder: (note?: string) => Order | null;
  loginManager: (pin: string) => boolean;
  logoutManager: () => void;
  setMenuAvailability: (itemId: string, available: boolean) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
};

const MANAGER_PIN = '2049';

const initialMenu: MenuItem[] = [
  {
    id: 'espresso',
    name: 'Эспрессо',
    description: 'Крепкий кофе в маленькой чашке, основа всех кофейных напитков.',
    price: 3.5,
    category: 'Кофе',
    tags: ['классика', 'крепкий'],
    available: true,
  },
  {
    id: 'americano',
    name: 'Американо',
    description: 'Эспрессо с горячей водой, мягкий и бодрящий.',
    price: 4,
    category: 'Кофе',
    tags: ['популярно'],
    available: true,
  },
  {
    id: 'cortado',
    name: 'Кортадо',
    description: 'Эспрессо 30 мл + молоко 30 мл, идеальный баланс сладости.',
    price: 4.5,
    category: 'Кофе',
    tags: ['баристо любимое'],
    available: true,
  },
  {
    id: 'flat-white',
    name: 'Флэт уайт',
    description: 'Двойной ристретто и микропенка, мягкий вкус без горечи.',
    price: 5.5,
    category: 'Кофе',
    tags: ['популярно'],
    available: true,
  },
  {
    id: 'cappuccino',
    name: 'Капучино',
    description: 'Эспрессо с молоком и пенкой, классика итальянской кофейни.',
    price: 5,
    category: 'Кофе',
    tags: ['классика'],
    available: true,
  },
  {
    id: 'latte',
    name: 'Латте',
    description: 'Эспрессо с большим количеством молока и тонким слоем пены.',
    price: 5.5,
    category: 'Кофе',
    tags: ['мягкий'],
    available: true,
  },
  {
    id: 'raf',
    name: 'Раф-ваниль',
    description: 'Эспрессо, сливки и ванильный сахар, шелковистая текстура.',
    price: 6,
    category: 'Авторские',
    tags: ['сладко'],
    available: true,
  },
  {
    id: 'caramel-macchiato',
    name: 'Карамельный макиато',
    description: 'Ванильный сироп, эспрессо, молоко и карамельный соус.',
    price: 6.5,
    category: 'Авторские',
    tags: ['сладко', 'популярно'],
    available: true,
  },
  {
    id: 'mocha',
    name: 'Мокко',
    description: 'Шоколадный сироп, эспрессо, молоко и взбитые сливки.',
    price: 6,
    category: 'Авторские',
    tags: ['шоколад', 'сладко'],
    available: true,
  },
  {
    id: 'matcha-tonic',
    name: 'Матча-тоник',
    description: 'Холодный тоник, матча, цитрус. Заряд бодрости без кофеина.',
    price: 6.5,
    category: 'Холодные',
    tags: ['без кофеина', 'лето'],
    available: true,
  },
  {
    id: 'iced-latte',
    name: 'Айс латте',
    description: 'Холодный латте со льдом, освежающий в жаркий день.',
    price: 5.5,
    category: 'Холодные',
    tags: ['холодный', 'лето'],
    available: true,
  },
  {
    id: 'lemonade',
    name: 'Домашний лимонад',
    description: 'Свежий лимон, мята, мед. Натуральный и освежающий.',
    price: 4.5,
    category: 'Холодные',
    tags: ['без кофеина', 'натуральный'],
    available: true,
  },
  {
    id: 'salmon-bagel',
    name: 'Бейгл с лососем',
    description: 'Крем-сыр, маринованный огурец, укроп, кунжутный бейгл.',
    price: 9.5,
    category: 'Еда',
    tags: ['хит', 'сытно'],
    available: true,
  },
  {
    id: 'avo-toast',
    name: 'Авокадо-тост',
    description: 'Закваска, крем из авокадо, кинза, томаты черри, чили.',
    price: 8,
    category: 'Еда',
    tags: ['vegan'],
    spicy: true,
    vegetarian: true,
    available: true,
  },
  {
    id: 'club-sandwich',
    name: 'Клуб-сэндвич',
    description: 'Курица, бекон, салат, томат, майонез в трех слоях.',
    price: 10.5,
    category: 'Еда',
    tags: ['сытно', 'классика'],
    available: true,
  },
  {
    id: 'caesar-salad',
    name: 'Салат Цезарь',
    description: 'Курица, пармезан, крутоны, соус Цезарь.',
    price: 8.5,
    category: 'Еда',
    tags: ['салат', 'популярно'],
    available: true,
  },
  {
    id: 'cheesecake',
    name: 'Баскский чизкейк',
    description: 'Запеченный до карамельной корочки, подаем со сметаной.',
    price: 6.5,
    category: 'Десерт',
    tags: ['gluten'],
    available: false,
  },
  {
    id: 'tiramisu',
    name: 'Тирамису',
    description: 'Классический итальянский десерт с маскарпоне и кофе.',
    price: 7,
    category: 'Десерт',
    tags: ['итальянский', 'классика'],
    available: true,
  },
  {
    id: 'brownie',
    name: 'Шоколадный брауни',
    description: 'Теплый брауни с грецкими орехами и мороженым.',
    price: 5.5,
    category: 'Десерт',
    tags: ['шоколад', 'теплое'],
    available: true,
  },
];

const seededOrders: Order[] = [
  {
    id: 'ORD-301',
    tableCode: 'A12',
    items: [
      { itemId: 'flat-white', quantity: 2 },
      { itemId: 'salmon-bagel', quantity: 1 },
    ],
    status: 'preparing',
    createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    total: 20.5,
  },
  {
    id: 'ORD-302',
    tableCode: 'B07',
    items: [{ itemId: 'raf', quantity: 1 }],
    status: 'ready',
    createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
    total: 6,
  },
];

const CafeContext = createContext<CafeContextShape | undefined>(undefined);

export function CafeProvider({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState<MenuItem[]>(initialMenu);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [tableCode, setTableCode] = useState('');
  const [orders, setOrders] = useState<Order[]>(seededOrders);
  const [manager, setManager] = useState<ManagerState>({ loggedIn: false, name: 'Manager' });

  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const item = menu.find((m) => m.id === line.itemId);
        return item ? sum + item.price * line.quantity : sum;
      }, 0),
    [cart, menu]
  );

  const tableOrders = useMemo(
    () => orders.filter((o) => o.tableCode === tableCode),
    [orders, tableCode]
  );

  const addToCart = (itemId: string) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.itemId === itemId);
      if (existing) {
        return prev.map((line) =>
          line.itemId === itemId ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...prev, { itemId, quantity: 1 }];
    });
  };

  const updateCartItem = (itemId: string, quantity: number, note?: string) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((line) => line.itemId !== itemId);
      }
      return prev.map((line) =>
        line.itemId === itemId ? { ...line, quantity, note: note ?? line.note } : line
      );
    });
  };

  const clearCart = () => setCart([]);

  const placeOrder = (note?: string) => {
    if (!tableCode || cart.length === 0) {
      return null;
    }
    const id = `ORD-${Date.now().toString().slice(-5)}`;
    const newOrder: Order = {
      id,
      tableCode,
      items: cart,
      status: 'pending',
      createdAt: new Date().toISOString(),
      note,
      total: parseFloat(cartTotal.toFixed(2)),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const loginManager = (pin: string) => {
    if (pin.trim() === MANAGER_PIN) {
      setManager({ loggedIn: true, name: 'Manager' });
      return true;
    }
    return false;
  };

  const logoutManager = () => setManager({ loggedIn: false, name: 'Manager' });

  const setMenuAvailability = (itemId: string, available: boolean) => {
    setMenu((prev) => prev.map((item) => (item.id === itemId ? { ...item, available } : item)));
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
  };

  const value: CafeContextShape = {
    menu,
    cart,
    tableCode,
    orders,
    manager,
    cartTotal,
    tableOrders,
    setTableCode,
    addToCart,
    updateCartItem,
    clearCart,
    placeOrder,
    loginManager,
    logoutManager,
    setMenuAvailability,
    updateOrderStatus,
  };

  return <CafeContext.Provider value={value}>{children}</CafeContext.Provider>;
}

export function useCafe() {
  const ctx = useContext(CafeContext);
  if (!ctx) {
    throw new Error('useCafe must be used within CafeProvider');
  }
  return ctx;
}
