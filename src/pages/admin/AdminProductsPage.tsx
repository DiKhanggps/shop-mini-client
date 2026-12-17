import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { getCategories } from "../../services/categoryService";
import type { Category } from "../../services/categoryService";
import { getAdminProducts, createProduct, updateProduct, setProductActive } from "../../services/productService";
import type { ProductInput, AdminProductPage, AdminProductQuery, AdminProduct } from "../../services/productService";
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";
import "../../styles/admin-products.css";

import { validateProductDraft, getGalleryImages, type Draft } from "../../utils/productDraftValidation";
const EMPTY: Draft = { name: "", price: "", stock: "0", categoryId: "", image: "", description: "", gallery: "" };
const PAGE_SIZE = 12;

export default function AdminProductsPage() {
  const { user } = useAuth();
  return user?.role === "admin" ? <ProductManager key={user.id} /> : null;
}

function ProductManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [categoryAttempt, setCategoryAttempt] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState<AdminProductQuery>({ page: 1, limit: PAGE_SIZE, sort: "newest", status: "all" });
  const [result, setResult] = useState<AdminProductPage | null>(null);
  const [listError, setListError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<Draft>({ ...EMPTY });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof Draft, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editorOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    const trigger = document.activeElement;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    nameRef.current?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [editorOpen]);

  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal).then(data => {
      if (!controller.signal.aborted) { setCategories(data); setCategoryError(""); }
    }).catch(err => { if (!controller.signal.aborted) setCategoryError(getErrorMessage(err)); });
    return () => controller.abort();
  }, [categoryAttempt]);

  useEffect(() => {
    const controller = new AbortController();
    getAdminProducts(query, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      if ((query.page ?? 1) > data.totalPages) {
        setQuery(old => ({ ...old, page: data.totalPages }));
        return;
      }
      setResult(data); setListError("");
    }).catch(err => { if (!controller.signal.aborted) { setResult(null); setListError(getErrorMessage(err)); } });
    return () => controller.abort();
  }, [query, attempt]);

  function changeQuery(next: Partial<AdminProductQuery>) {
    setResult(null); setListError(""); setQuery(old => ({ ...old, ...next }));
  }
  function refresh() { setListError(""); setAttempt(n => n + 1); }
  const errors = validateProductDraft(draft, categories.map(c => c.id));
  function markTouched(key: keyof Draft) { setTouched(old => ({ ...old, [key]: true })); }
  function field(key: keyof Draft, value: string) {
    setDraft(old => ({ ...old, [key]: value })); markTouched(key); setFormError("");
  }
  function visibleError(key: keyof Draft) { return (submitted || touched[key]) ? errors[key] : undefined; }
  function fieldProps(key: keyof Draft) {
    return { name: key, "aria-invalid": Boolean(visibleError(key)), "aria-describedby": visibleError(key) ? `tmh-ap-error-${key}` : undefined, onBlur: () => markTouched(key) };
  }
  function errorText(key: keyof Draft) {
    return visibleError(key) ? <span className="tmh-ap-field-error" id={`tmh-ap-error-${key}`} aria-live="polite">{visibleError(key)}</span> : null;
  }
  function resetFeedback() { setTouched({}); setSubmitted(false); setFormError(""); }
  function closeEditor() { if (!lock.current) setEditorOpen(false); }

  function edit(p: AdminProduct) {
    if (lock.current) return;
    const categoryId = p.categoryId ?? categories.find(c => c.name === p.category)?.id;
    setDraft({ name: p.name, price: String(p.price), stock: String(p.stock), categoryId: categoryId ? String(categoryId) : "", image: p.image ?? "", description: p.description ?? "", gallery: (p.images ?? []).filter(image => image !== p.image).join("\n") });
    setEditingId(p.id); resetFeedback(); setError(""); setMessage(""); setEditorOpen(true);
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    setSubmitted(true); setFormError("");
    const firstError = (Object.keys(errors) as (keyof Draft)[])[0];
    if (firstError) {
      setFormError("Vui lòng kiểm tra các trường được đánh dấu đỏ.");
      formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }
    const input: ProductInput = { name: draft.name.trim(), price: Number(draft.price), stock: Number(draft.stock), categoryId: Number(draft.categoryId), image: draft.image.trim(), description: draft.description.trim(), images: getGalleryImages(draft) };
    lock.current = true; setBusy(true);
    try {
      if (editingId !== null) { await updateProduct(editingId, input); setMessage(`Đã cập nhật sản phẩm #${editingId}.`); }
      else { const created = await createProduct(input); setMessage(`Đã thêm sản phẩm #${created.id}.`); }
      const wasEditing = editingId !== null;
      setEditorOpen(false);
      if (wasEditing) refresh();
      else { setKeyword(""); changeQuery({ page: 1, keyword: undefined, categoryId: undefined, sort: "newest", status: "all" }); }
    } catch (err) { setFormError(getErrorMessage(err)); }
    finally { lock.current = false; setBusy(false); }
  }
  function startAdd() {
    if (lock.current) return;
    setDraft({ ...EMPTY }); setEditingId(null); resetFeedback(); setError(""); setMessage(""); setEditorOpen(true);
  }
  async function toggleStatus(p: AdminProduct) {
    const next = !p.isActive;
    if (lock.current || !window.confirm(next
      ? `Mở khóa sản phẩm #${p.id} – ${p.name}? Sản phẩm sẽ được bán lại.`
      : `Tạm khóa sản phẩm #${p.id} – ${p.name}? Sản phẩm sẽ ẩn khỏi cửa hàng nhưng dữ liệu và đơn hàng cũ được giữ nguyên.`)) return;
    lock.current = true; setBusy(true); setError(""); setMessage("");
    try {
      await setProductActive(p.id, next);
      setMessage(`${next ? "Đã mở khóa" : "Đã tạm khóa"} sản phẩm #${p.id}.`);
      refresh();
    } catch (err) { setError(getErrorMessage(err)); }
    finally { lock.current = false; setBusy(false); }
  }
  return <main className="container tmh-admin-products">
    <nav className="tmh-ap-breadcrumb" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link> / <span>Quản trị sản phẩm</span></nav>
    <header className="tmh-ap-heading"><div><p className="tmh-ap-kicker">THEMUZIHOUSE / ADMIN</p><h1>Quản trị sản phẩm</h1><p>Quản lý danh mục, giá bán, hình ảnh và tồn kho.</p></div><div className="tmh-ap-actions"><button type="button" className="tmh-ap-primary" disabled={busy} onClick={startAdd}>+ Thêm sản phẩm</button><Link to="/">Xem cửa hàng ↗</Link></div></header>
    {message && <p className="tmh-ap-success" role="status">{message}</p>}
    {error && <p className="tmh-ap-error" role="alert">{error}</p>}
    <dialog ref={dialogRef} className="tmh-ap-dialog" aria-labelledby="tmh-ap-dialog-title" onCancel={e => { e.preventDefault(); closeEditor(); }}>
      {editorOpen && <form ref={formRef} className="tmh-ap-editor" onSubmit={save} noValidate>
        <div className="tmh-ap-modal-head">
          <div><p className="tmh-ap-kicker">THEMUZIHOUSE / ADMIN</p><h2 id="tmh-ap-dialog-title">{editingId === null ? "Thêm sản phẩm" : `Chỉnh sửa sản phẩm #${editingId}`}</h2><p>Nhập đầy đủ các trường có dấu *.</p></div>
          <button type="button" className="tmh-ap-close" disabled={busy} onClick={closeEditor} aria-label="Đóng hộp thoại">×</button>
        </div>
        <div className="tmh-ap-modal-body">
          {formError && <p className="tmh-ap-error" role="alert">{formError}</p>}
          <fieldset disabled={busy}>
            <label className="tmh-ap-wide">Tên sản phẩm *<input ref={nameRef} {...fieldProps("name")} value={draft.name} onChange={e => field("name", e.target.value)} required />{errorText("name")}</label>
            <label>Giá bán (đ) *<input {...fieldProps("price")} type="text" inputMode="numeric" value={draft.price} onChange={e => field("price", e.target.value)} placeholder="Ví dụ: 349000" required />{errorText("price")}</label>
            <label>Tồn kho *<input {...fieldProps("stock")} type="text" inputMode="numeric" value={draft.stock} onChange={e => field("stock", e.target.value)} placeholder="Ví dụ: 10" required />{errorText("stock")}</label>
            <label>Danh mục *<select {...fieldProps("categoryId")} required value={draft.categoryId} onChange={e => field("categoryId", e.target.value)}><option value="">Chọn danh mục</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{errorText("categoryId")}</label>
            <label>Đường dẫn ảnh đại diện<input {...fieldProps("image")} value={draft.image} onChange={e => field("image", e.target.value)} placeholder="/images/… hoặc https://…" />{errorText("image")}</label>
            <label className="tmh-ap-wide">Mô tả<textarea {...fieldProps("description")} rows={3} value={draft.description} onChange={e => field("description", e.target.value)} />{errorText("description")}</label>
            <label className="tmh-ap-wide">Ảnh bổ sung (mỗi dòng một đường dẫn)<textarea {...fieldProps("gallery")} rows={3} value={draft.gallery} onChange={e => field("gallery", e.target.value)} placeholder="Giữ nguyên album hoặc chỉnh sửa đường dẫn" />{errorText("gallery")}</label>
          </fieldset>
          {categoryError && <p role="alert" className="tmh-ap-error">{categoryError} <button type="button" disabled={busy} onClick={() => setCategoryAttempt(n => n + 1)}>Thử lại</button></p>}
          {!categoryError && categories.length === 0 && <p role="status">Chưa có danh mục khả dụng.</p>}
        </div>
        <div className="tmh-ap-modal-foot"><button className="tmh-ap-secondary" type="button" disabled={busy} onClick={closeEditor}>Hủy</button><button className="tmh-ap-primary" type="submit" disabled={busy || categories.length === 0}>{busy ? "Đang xử lý…" : editingId === null ? "Thêm sản phẩm" : "Lưu thay đổi"}</button></div>
      </form>}
    </dialog>
    <section className="tmh-ap-list" aria-label="Danh sách sản phẩm">
      <div className="tmh-ap-sectionhead"><h2>Danh sách sản phẩm {result ? `(${result.total})` : ""}</h2><button className="tmh-ap-secondary" type="button" onClick={refresh} disabled={busy}>↻ Cập nhật</button></div>
      <form className="tmh-ap-filters" onSubmit={e => { e.preventDefault(); changeQuery({ keyword: keyword.trim() || undefined, page: 1 }); }}>
        <label>Tìm kiếm<input value={keyword} maxLength={200} onChange={e => setKeyword(e.target.value)} placeholder="Tên sản phẩm" /></label>
        <label>Danh mục<select value={query.categoryId ?? ""} onChange={e => changeQuery({ categoryId: e.target.value ? Number(e.target.value) : undefined, page: 1 })}><option value="">Tất cả</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Trạng thái<select value={query.status ?? "all"} onChange={e => changeQuery({ status: e.target.value as AdminProductQuery["status"], page: 1 })}><option value="all">Tất cả</option><option value="active">Đang hoạt động</option><option value="inactive">Đã tạm khóa</option></select></label>
        <label>Sắp xếp<select value={query.sort} onChange={e => changeQuery({ sort: e.target.value as AdminProductQuery["sort"], page: 1 })}><option value="newest">Mới nhất</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option></select></label>
        <button type="submit" className="tmh-ap-primary" disabled={busy}>Tìm kiếm</button>
      </form>
      {listError ? <p className="tmh-ap-error" role="alert">{listError} <button type="button" onClick={refresh}>Thử lại</button></p> : !result ? <p role="status">Đang tải sản phẩm…</p> : result.items.length === 0 ? <p>Không có sản phẩm phù hợp.</p> : <>
        <div className="tmh-ap-tablewrap"><table><thead><tr><th>Mã</th><th>Sản phẩm</th><th>Danh mục</th><th>Giá bán</th><th>Tồn kho</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{result.items.map(p => <tr key={p.id}><td>#{p.id}</td><td><div className="tmh-ap-product">{p.image && <img src={p.image} alt="" loading="lazy" />}{p.isActive ? <Link to={`/products/${p.id}`}>{p.name}</Link> : <span>{p.name}</span>}</div></td><td>{p.category}</td><td className="tmh-ap-number">{formatPrice(Number(p.price))}</td><td><span className={p.stock === 0 ? "tmh-ap-out" : ""}>{p.stock}</span></td><td><span className={p.isActive ? "tmh-ap-active" : "tmh-ap-inactive"}>{p.isActive ? "Đang hoạt động" : "Đã tạm khóa"}</span></td><td><div className="tmh-ap-actions"><button type="button" className="tmh-ap-secondary" disabled={busy} onClick={() => edit(p)} aria-label={`Sửa ${p.name}`}>Sửa</button><button type="button" className={p.isActive ? "tmh-ap-delete" : "tmh-ap-unlock"} disabled={busy} onClick={() => toggleStatus(p)} aria-label={`${p.isActive ? "Tạm khóa" : "Mở khóa"} ${p.name}`}>{p.isActive ? "Tạm khóa" : "Mở khóa"}</button></div></td></tr>)}</tbody></table></div>
        <div className="tmh-ap-pagination"><button className="tmh-ap-secondary" type="button" disabled={busy || result.page <= 1} onClick={() => changeQuery({ page: result.page - 1 })}>← Trước</button><span>Trang {result.page}/{result.totalPages}</span><button className="tmh-ap-secondary" type="button" disabled={busy || result.page >= result.totalPages} onClick={() => changeQuery({ page: result.page + 1 })}>Sau →</button></div>
      </>}
    </section>
  </main>;
}
