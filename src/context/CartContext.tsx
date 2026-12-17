import { createContext, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "../data/products";
import { getProductById } from "../services/productService";
import { ApiError } from "../services/api";
import { createOrder, validateCustomer, rememberOrderId } from "../services/orderService";
import type { CustomerDetails, OrderRequest, OrderReceipt, PaymentMethod } from "../services/orderService";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  stock: number;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  selectedIds: number[];
  selectItems: (ids: number[]) => void;
  busy: boolean;
  syncError: string;
  syncNotice: string;
  toastMessage: string | null;
  toastKind: "success" | "warning";
  clearToast: () => void;
  add: (product: Product, qty?: number) => Promise<boolean>;
  updateQty: (id: number, qty: number) => Promise<boolean>;
  refreshCart: () => Promise<boolean>;
  remove: (id: number) => void;
  clear: () => void;
  checkoutPending: OrderRequest | null;
  checkoutError: string;
  receipt: OrderReceipt | null;
  dismissReceipt: () => void;
  submitOrder: (details: CustomerDetails, selectedIds: readonly number[], paymentMethod?: PaymentMethod) => Promise<OrderReceipt | null>;
};

export const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "shop_cart_api_v1";
const PENDING_KEY = "shop_checkout_pending_v1";

// Do not display exact inventory quantities from API error messages.
function publicCartMessage(message: string): string {
  return /(?:chỉ\s+còn|còn\s+lại|còn|tối\s+đa)\s+\d+\s+(?:sản\s+phẩm|đơn\s+vị)/iu.test(message)
    ? "Số lượng yêu cầu không khả dụng. Vui lòng kiểm tra lại giỏ hàng."
    : message;
}

function readPending(): OrderRequest | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "null") as OrderRequest | null;
    if (!saved || typeof saved.checkoutKey !== "string" || !Array.isArray(saved.items) || !saved.items.length) return null;
    validateCustomer(saved);
    return saved;
  } catch { return null; }
}

function readCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    const ids = new Set<number>();
    return saved.filter((item): item is CartItem => {
      if (!item || !Number.isSafeInteger(item.id) || item.id <= 0 ||
          !Number.isSafeInteger(item.qty) || item.qty <= 0 || ids.has(item.id) ||
          !Number.isSafeInteger(item.stock) || item.stock < 0 ||
          !Number.isSafeInteger(item.price) || item.price < 0 ||
          typeof item.name !== "string" || typeof item.image !== "string") return false;
      ids.add(item.id);
      return true;
    });
  } catch { return []; }
}

function snapshot(product: Product, qty: number): CartItem {
  return { id: product.id, name: product.name, price: product.price,
    image: product.image, stock: product.stock, qty };
}

async function fetchCurrent(id: number): Promise<Product | undefined> {
  const product = await getProductById(id, AbortSignal.timeout(15000));
  if (product && (product.id !== id || !Number.isSafeInteger(product.stock) || product.stock < 0 ||
      !Number.isSafeInteger(product.price) || product.price < 0 ||
      typeof product.name !== "string" || typeof product.image !== "string")) {
    throw new Error("Dữ liệu giá hoặc tồn kho từ máy chủ không hợp lệ.");
  }
  return product;
}

// Keep unavailable lines visible for the customer to remove; never silently lose the cart.
function reconcile(item: CartItem, fresh: Product | undefined): CartItem {
  if (!fresh) return { ...item, stock: 0 };
  return snapshot(fresh, item.qty);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart);
  const itemsRef = useRef(items);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [syncNotice, setSyncNotice] = useState("");
  const [checkoutPending, setCheckoutPending] = useState<OrderRequest | null>(readPending);
  const pendingRef = useRef(checkoutPending);
  const [checkoutError, setCheckoutError] = useState("");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [toast, setToast] = useState<{ message: string; kind: "success" | "warning" } | null>(null);

  const commit = useCallback((next: CartItem[]) => {
    itemsRef.current = next;
    setItems(next);
    const remainingIds = new Set(next.map(item => item.id));
    setSelectedIds(previous => previous.filter(id => remainingIds.has(id)));
    if (!next.length) { setSyncNotice(""); setSyncError(""); }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Cart remains usable in memory. */ }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.kind === "warning" ? 6500 : 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string, kind: "success" | "warning" = "success") => {
    setToast({ message, kind });
  }, []);

  const run = useCallback(async (task: () => Promise<boolean>): Promise<boolean> => {
    if (locked.current) return false;
    locked.current = true;
    setBusy(true);
    try {
      const result = await task();
      return result;
    } catch (error) {
      const message = error instanceof Error ? publicCartMessage(error.message) : "Không thể kiểm tra giỏ hàng.";
      setSyncError(message);
      notify(message, "warning");
      return false;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }, [notify]);

  // Called only while run() owns the cart lock, including checkout preflight.
  const synchronize = useCallback(async (ids?: ReadonlySet<number>) => {
    const before = itemsRef.current;
    const target = before.filter(item => !ids || ids.has(item.id));
    const fresh = await Promise.all(target.map(item => fetchCurrent(item.id)));
    const updates = new Map(target.map((item, index) => [item.id, reconcile(item, fresh[index])]));
    const next = before.map(item => updates.get(item.id) ?? item);
    const priceChanged = target.some(item => updates.get(item.id)!.price !== item.price);
    const unavailable = [...updates.values()].some(item => item.stock <= 0 || item.qty > Math.min(item.stock, 99));
    commit(next);
    setSyncError("");
    if (priceChanged) setSyncNotice("Giá sản phẩm đã thay đổi. Vui lòng kiểm tra lại tổng tiền.");
    return { priceChanged, unavailable };
  }, [commit]);

  const refreshCart = useCallback(() => run(async () => {
    if (pendingRef.current) return false;
    const result = await synchronize();
    return !result.unavailable;
  }), [run, synchronize]);

  const add = (product: Product, qty = 1) => run(async () => {
    if (pendingRef.current) { notify("Vui lòng hoàn tất kiểm tra đơn hàng đang chờ trong giỏ hàng.", "warning"); return false; }
    setReceipt(null);
    if (!Number.isSafeInteger(qty) || qty < 1) return false;
    const fresh = await fetchCurrent(product.id);
    const before = itemsRef.current;
    const existing = before.find(item => item.id === product.id);
    const next = before.map(item => item.id === product.id ? reconcile(item, fresh) : item);
    if (existing && fresh && existing.price !== fresh.price) setSyncNotice("Giá sản phẩm đã thay đổi. Vui lòng kiểm tra lại tổng tiền.");
    if (!fresh || fresh.stock === 0) {
      commit(next);
      notify("Sản phẩm đã hết hàng hoặc không còn được bán.", "warning");
      return false;
    }
    const previousQty = existing?.qty ?? 0;
    if (previousQty + qty > Math.min(fresh.stock, 99)) {
      commit(next);
      notify("Không thể thêm số lượng đã chọn. Vui lòng giảm số lượng.", "warning");
      return false;
    }
    const line = snapshot(fresh, previousQty + qty);
    commit(existing ? next.map(item => item.id === fresh.id ? line : item) : [...next, line]);
    notify(`Đã thêm "${fresh.name}" (x${qty}) vào giỏ hàng!`);
    return true;
  });

  const updateQty = async (id: number, qty: number): Promise<boolean> => {
    if (locked.current || pendingRef.current || !Number.isSafeInteger(qty)) return false;
    const existing = itemsRef.current.find(item => item.id === id);
    if (!existing) return false;
    // Removing/reducing is allowed even when the server is offline.
    if (qty <= 0) { commit(itemsRef.current.filter(item => item.id !== id)); return true; }
    if (qty <= existing.qty) {
      commit(itemsRef.current.map(item => item.id === id ? { ...item, qty } : item));
      return true;
    }
    return run(async () => {
      const fresh = await fetchCurrent(id);
      const next = itemsRef.current.map(item => item.id === id ? reconcile(item, fresh) : item);
      if (fresh && existing.price !== fresh.price) setSyncNotice("Giá sản phẩm đã thay đổi. Vui lòng kiểm tra lại tổng tiền.");
      if (!fresh || qty > Math.min(fresh.stock, 99)) {
        commit(next);
        notify(fresh ? "Số lượng yêu cầu không khả dụng. Vui lòng giảm số lượng." : "Sản phẩm không còn được bán.", "warning");
        return false;
      }
      commit(next.map(item => item.id === id ? snapshot(fresh, qty) : item));
      return true;
    });
  };

  const remove = (id: number) => { if (!locked.current && !pendingRef.current) commit(itemsRef.current.filter(item => item.id !== id)); };
  const clear = () => { if (!locked.current && !pendingRef.current) { commit([]); setSyncError(""); } };
  const selectItems = (ids: number[]) => {
    if (locked.current || pendingRef.current) return;
    const existing = new Set(itemsRef.current.map(item => item.id));
    setSelectedIds([...new Set(ids)].filter(id => existing.has(id)));
  };
  const submitOrder = async (details: CustomerDetails, ids: readonly number[], paymentMethod: PaymentMethod = "cod"): Promise<OrderReceipt | null> => {
    let confirmed: OrderReceipt | null = null;
    await run(async () => {
      setCheckoutError("");
      let request = pendingRef.current;
      if (!request) {
        try {
          const customer = validateCustomer(details);
          const chosen = new Set(ids);
          if (!chosen.size || [...chosen].some(id => !itemsRef.current.some(item => item.id === id))) {
            throw new Error("Vui lòng chọn sản phẩm còn trong giỏ hàng để đặt hàng.");
          }
          setReceipt(null);
          // Never update/rebuild an uncertain pending checkout: replay its original key/payload.
          // For a new order, refresh first and require explicit reconfirmation after price changes.
          let checked: Awaited<ReturnType<typeof synchronize>>;
          try { checked = await synchronize(chosen); }
          catch (error) {
            setSyncError(error instanceof Error ? publicCartMessage(error.message) : "Không thể kiểm tra giỏ hàng.");
            setCheckoutError("Chưa xác minh được giá và tồn kho. Vui lòng thử lại khi kết nối ổn định.");
            return false;
          }
          if (checked.priceChanged) {
            setCheckoutError("Giá vừa thay đổi. Hãy xem lại tổng tiền rồi nhấn đặt hàng lần nữa.");
            return false;
          }
          if (checked.unavailable) {
            setCheckoutError("Một số sản phẩm không đủ tồn kho. Hãy điều chỉnh giỏ hàng trước khi đặt hàng.");
            return false;
          }
          const lines = itemsRef.current.filter(item => chosen.has(item.id));
          if (!lines.length || lines.some(item => item.stock <= 0 || item.qty > item.stock || item.qty > 99)) {
            throw new Error("Giỏ hàng trống, có sản phẩm không khả dụng hoặc số lượng không hợp lệ (tối đa 99 mỗi sản phẩm).");
          }
          request = { ...customer, paymentMethod, checkoutKey: crypto.randomUUID(), items: lines.map(item => ({
            productId: item.id, quantity: item.qty, expectedUnitPrice: item.price
          })) };
          // Keep an identical request in this browser tab until its result is known.
          sessionStorage.setItem(PENDING_KEY, JSON.stringify(request));
          pendingRef.current = request;
          setCheckoutPending(request);
        } catch (error) {
          setCheckoutError(error instanceof Error ? publicCartMessage(error.message) : "Không thể chuẩn bị đơn hàng.");
          return false;
        }
      }
      try {
        const result = await createOrder(request);
        // Remove only the lines in the confirmed request, including an idempotent replay.
        const purchased = new Set(request.items.map(item => item.productId));
        commit(itemsRef.current.filter(item => !purchased.has(item.id)));
        rememberOrderId(result.id);
        confirmed = result;
        setReceipt(result);
        setSyncError("");
        pendingRef.current = null;
        setCheckoutPending(null);
        try { sessionStorage.removeItem(PENDING_KEY); } catch { /* Same key remains safe to replay. */ }
        notify((result.paymentMethod === "momo" || result.paymentMethod === "momo_qr") && result.paymentStatus !== "paid" ? `Đã tạo đơn #${result.id}. Vui lòng hoàn tất thanh toán MoMo.` : `Đặt hàng #${result.id} thành công!`);
        return true;
      } catch (error) {
        const rawMessage = error instanceof Error ? error.message : "Không thể xác nhận đơn hàng.";
        const message = publicCartMessage(rawMessage);
        if (error instanceof ApiError && (error.status === 400 || error.status === 409) && !rawMessage.includes("Mã yêu cầu")) {
          pendingRef.current = null;
          setCheckoutPending(null);
          const retryIds = new Set(request.items.map(item => item.productId));
          setSelectedIds(itemsRef.current.filter(item => retryIds.has(item.id)).map(item => item.id));
          try { sessionStorage.removeItem(PENDING_KEY); } catch { /* Ignore unavailable storage. */ }
          try {
            await synchronize(new Set(request.items.map(item => item.productId)));
            setCheckoutError(`${message} Giỏ hàng đã được kiểm tra lại. Hãy xem thông tin trước khi đặt lại.`);
          } catch (syncFailure) {
            setSyncError(syncFailure instanceof Error ? publicCartMessage(syncFailure.message) : "Không thể kiểm tra giỏ hàng.");
            setCheckoutError(`${message} Chưa thể kiểm tra lại giỏ hàng. Vui lòng thử lại.`);
          }
        } else {
          setCheckoutError(`${message} Chưa biết đơn đã được tạo hay chưa. Không đặt đơn mới; hãy kiểm tra lại cùng yêu cầu.`);
        }
        return false;
      }
    });
    return confirmed;
  };
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider value={{ items, count, total, selectedIds, selectItems, busy, syncError, syncNotice,
      toastMessage: toast?.message ?? null, toastKind: toast?.kind ?? "success",
      clearToast: () => setToast(null), add, updateQty, refreshCart, remove, clear,
      checkoutPending, checkoutError, receipt, dismissReceipt: () => setReceipt(null), submitOrder }}>
      {children}
    </CartContext.Provider>
  );
}
