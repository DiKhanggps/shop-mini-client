import { useEffect, useId, useState } from "react";
import { Link } from "react-router";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";
import { StatePanel } from "./SystemState";
import "../styles/shop-the-look.css";

type Hotspot = { x?: number; y?: number; productName: string; primaryImage: string };
type Look = { label: string; title: string; description: string; image: string; alt: string; width: number; height: number; demo: boolean; source?: string; hotspots: Hotspot[] };
// The coordinates refer to the uncropped original photograph. IKEA dataset: non-commercial demo only.
const configuredLooks: Look[] = [
  {
    "label": "Góc đọc sách",
    "title": "Một góc đọc sách đầy cảm hứng",
    "description": "Kệ sách, ghế thư giãn và ánh đèn ấm tạo thành một góc riêng cho những giờ nghỉ.",
    "image": "/images/ikea-demo/reading.jpg",
    "alt": "Góc đọc sách với kệ, ghế bập bênh, bàn, đèn, thảm và bát gỗ",
    "width": 1024,
    "height": 1024,
    "demo": true,
    "hotspots": [
      {
        "x": 30,
        "y": 72,
        "productName": "Ghế bập bênh khung gỗ sáng",
        "primaryImage": "/images/ikea-demo/490.904.81.jpg"
      },
      {
        "x": 65,
        "y": 28,
        "productName": "Tủ sách cửa kính màu gỗ sáng",
        "primaryImage": "/images/ikea-demo/990.234.08.jpg"
      },
      {
        "x": 12,
        "y": 75,
        "productName": "Bộ bàn lồng gỗ sáng",
        "primaryImage": "/images/ikea-demo/802.806.76.jpg"
      },
      {
        "x": 10,
        "y": 35,
        "productName": "Đèn đứng chụp trắng",
        "primaryImage": "/images/ikea-demo/102.911.31.jpg"
      },
      {
        "x": 60,
        "y": 91,
        "productName": "Thảm tròn màu kem",
        "primaryImage": "/images/ikea-demo/702.836.75.jpg"
      },
      {
        "x": 50,
        "y": 39,
        "productName": "Bát gỗ trang trí",
        "primaryImage": "/images/ikea-demo/602.143.43.jpg"
      }
    ]
  },
  {
    "label": "Góc bàn ăn",
    "title": "Bữa ăn giản dị mỗi ngày",
    "description": "Bàn gỗ sáng, ghế tối màu cùng những món đồ treo gọn gàng cho góc ăn uống.",
    "image": "/images/ikea-demo/dining.jpg",
    "alt": "Bàn ăn gỗ sáng, ghế đen, đèn thả, đồng hồ và ống đựng dụng cụ",
    "width": 1024,
    "height": 1432,
    "demo": true,
    "hotspots": [
      {
        "x": 15,
        "y": 55,
        "productName": "Ghế ăn tựa nan màu đen",
        "primaryImage": "/images/ikea-demo/002.110.88.jpg"
      },
      {
        "x": 45,
        "y": 54,
        "productName": "Bàn ăn gỗ sáng",
        "primaryImage": "/images/ikea-demo/146.300.09.jpg"
      },
      {
        "x": 48,
        "y": 22,
        "productName": "Đèn thả trần chụp trắng",
        "primaryImage": "/images/ikea-demo/500.894.05.jpg"
      },
      {
        "x": 46,
        "y": 39,
        "productName": "Ống treo đựng dụng cụ màu trắng",
        "primaryImage": "/images/ikea-demo/002.020.79.jpg"
      },
      {
        "x": 9,
        "y": 8,
        "productName": "Đồng hồ treo tường viền đen",
        "primaryImage": "/images/ikea-demo/600.989.75.jpg"
      }
    ]
  },
  {
    "label": "Góc Giáng sinh",
    "title": "Bàn tiệc nhỏ, mùa lễ ấm áp",
    "description": "Khăn trải bàn kem đỏ, đĩa sứ viền đỏ và những điểm nhấn Giáng sinh cùng một không gian bàn ăn.",
    "image": "/images/shop-the-look/christmas-table.jpg",
    "alt": "Bàn ăn Giáng sinh IKEA với khăn trải bàn kem đỏ, bộ đĩa sứ và đồ trang trí",
    "width": 1024,
    "height": 1024,
    "demo": false,
    "source": "https://www.ikea.com/se/en/rooms/dining/how-to/set-the-christmas-table-in-5-styles-pxm4f426a30f4a311e9a0875b4d28997fdb/",
    "hotspots": [
      {
        "x": 33,
        "y": 64.5,
        "productName": "Đĩa sứ Noel viền đỏ",
        "primaryImage": "/images/christmas-2026/noel-02.jpg"
      },
      {
        "x": 43,
        "y": 73,
        "productName": "Khăn trải bàn Giáng sinh kem đỏ",
        "primaryImage": "/images/christmas-2026/noel-22.jpg"
      }
    ]
  }
];

function findLookProduct(products: Product[], spot: Hotspot): Product | undefined {
  const matches = products.filter(p => p.image === spot.primaryImage);
  if (matches.length === 1) return matches[0];
  if (matches.length > 1 || (spot.primaryImage.startsWith('/images/ikea-demo/') || spot.primaryImage.startsWith('/images/christmas-2026/'))) return undefined;
  const named = products.filter(p => p.name === spot.productName);
  return named.length === 1 ? named[0] : undefined;
}
type Props = { products: Product[]; loading: boolean; error: string; onRetry: () => void };

export default function ShopTheLook({ products, loading, error, onRetry }: Props) {
  const headingId = useId();
  const panelId = useId();
  const [active, setActive] = useState(0);
  const [seasonalDimensions, setSeasonalDimensions] = useState<{ width: number; height: number } | null>(null);
  // The optional scene is only offered if its local image actually loads.
  useEffect(() => {
    const img = new Image();
    let disposed = false;
    img.onload = () => { if (!disposed && img.naturalWidth && img.naturalHeight) setSeasonalDimensions({ width: img.naturalWidth, height: img.naturalHeight }); };
    img.onerror = () => { if (!disposed) setSeasonalDimensions(null); };
    img.src = configuredLooks[2].image;
    return () => { disposed = true; img.onload = null; img.onerror = null; };
  }, []);
  const looks = seasonalDimensions
    ? [...configuredLooks.slice(0, 2), { ...configuredLooks[2], ...seasonalDimensions }]
    : configuredLooks.slice(0, 2);
  const [selected, setSelected] = useState(0);
  const [brokenImages, setBrokenImages] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [addedId, setAddedId] = useState<number | null>(null);
  const { add, items, busy, checkoutPending } = useCart();
  const look = looks[active] ?? looks[0];
  const matched = look.hotspots.map(spot => !loading && !error ? findLookProduct(products, spot) : undefined);
  const product = matched[selected];
  const qty = product ? items.find(item => item.id === product.id)?.qty ?? 0 : 0;
  const outOfStock = !!product && product.stock <= 0;
  const atLimit = !!product && qty >= product.stock;
  const failedImage = brokenImages.includes(look.image);
  function chooseLook(index: number) { setActive(index); setSelected(0); setAddedId(null); }
  function chooseProduct(index: number) { setSelected(index); setAddedId(null); }
  async function addSelected() {
    if (!product || adding || busy || checkoutPending || outOfStock || atLimit) return;
    setAdding(true); setAddedId(null);
    try { if (await add(product)) setAddedId(product.id); }
    finally { setAdding(false); }
  }
  return (
    <section className="shop-look" aria-labelledby={headingId}>
      <div className="shop-look-heading">
        <div><span className="eyebrow">CẢM HỨNG SỐNG / SHOP THE LOOK</span><h2 id={headingId}>Một không gian, những điều giản dị.</h2><p>Khám phá những món đồ cùng xuất hiện trong một không gian sống.</p></div>
        <div className="shop-look-heading-links"><Link className="shop-look-link" to="/#catalog">Khám phá bộ sưu tập <span aria-hidden="true">→</span></Link><Link className="shop-look-link" to="/?tag=christmas#catalog">Bộ sưu tập Giáng sinh <span aria-hidden="true">→</span></Link></div>
      </div>
      <div className="shop-look-tabs shop-look-tabs-scenes" style={{ gridTemplateColumns: `repeat(${looks.length}, minmax(0, 1fr))` }} role="group" aria-label="Chọn không gian">
        {looks.map((item, index) => <button key={item.image} type="button" aria-pressed={active === index} onClick={() => chooseLook(index)}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{item.label}</button>)}
      </div>
      <div className="shop-look-layout">
        <div className="shop-look-photo" style={{ aspectRatio: `${look.width} / ${look.height}` }}>
          {!failedImage ? <img key={look.image} src={look.image} alt={look.alt} width={look.width} height={look.height} loading="lazy" onError={() => setBrokenImages(previous => [...previous, look.image])} /> : <div className="shop-look-photo-fallback" role="status">Ảnh không gian chưa tải được.</div>}
          {!failedImage && look.hotspots.map((spot,index) => matched[index] && spot.x !== undefined && spot.y !== undefined && <button key={spot.primaryImage} type="button" className="shop-look-hotspot" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} aria-label={`Xem ${spot.productName}`} aria-pressed={selected === index} aria-controls={panelId} onClick={() => chooseProduct(index)}><span aria-hidden="true">{String(index+1).padStart(2,"0")}</span></button>)}
          {<span className="shop-look-caption">{String(active + 1).padStart(2, "0")} / {look.label}</span>}
        </div>
        <div className="shop-look-copy" id={panelId}>
          <span className="shop-look-index">{String(active + 1).padStart(2, "0")} / {String(looks.length).padStart(2, "0")}</span>
          <h3>{look.title}</h3><p>{look.description}</p>
          {look.source && <p className="shop-look-source">Ảnh không gian IKEA · <a href={look.source} target="_blank" rel="noreferrer">Nguồn ảnh</a> · <Link to="/?tag=christmas#catalog">Xem bộ sưu tập Noel →</Link></p>}
          {look.demo && <p className="shop-look-source">Ảnh IKEA · Dữ liệu minh họa phi thương mại · <a href="https://github.com/IvonaTau/ikea" target="_blank" rel="noreferrer">Nguồn ảnh</a></p>}
          {loading ? <div className="shop-look-loading" role="status"><div className="system-skeleton" aria-hidden="true"/><span>Đang tải thông tin sản phẩm…</span></div> : error ? <StatePanel kind="error" title="Không tải được sản phẩm" message={error} onRetry={onRetry} /> : <>
            {look.hotspots.length > 1 && <div className="shop-look-picker" role="group" aria-label="Sản phẩm trong ảnh">
              {look.hotspots.map((spot,index) => <button key={spot.primaryImage} type="button" aria-pressed={selected===index} aria-controls={panelId} disabled={!matched[index]} onClick={() => chooseProduct(index)}><span>{String(index+1).padStart(2,"0")}</span>{spot.productName}{!matched[index] && <small>Chưa có dữ liệu</small>}</button>)}
            </div>}
            {!product ? <p className="shop-look-unavailable" role="status">Sản phẩm này hiện không có trong danh mục kinh doanh.</p> : <div className="shop-look-product" key={product.id}>
              <Link className="shop-look-product-image" to={`/products/${product.id}`}><img src={product.image} alt={product.name} loading="lazy" width={104} height={104} /></Link>
              <div className="shop-look-product-info"><span>{product.category}</span><Link to={`/products/${product.id}`}>{product.name}</Link><strong>{product.price.toLocaleString("vi-VN")} đ</strong><small>{outOfStock ? "Tạm hết hàng" : "Còn hàng"}</small></div>
              <button className="shop-look-add" type="button" disabled={adding || busy || !!checkoutPending || atLimit || outOfStock} onClick={addSelected}>{outOfStock ? "Hết hàng" : checkoutPending ? "Đang chờ xác nhận đơn" : adding || busy ? "Đang kiểm tra…" : atLimit ? "Đã đạt giới hạn" : "Thêm vào giỏ"} <span aria-hidden="true">+</span></button>
              <span className="shop-look-feedback" role="status">{addedId === product.id && qty > 0 ? "Đã thêm vào giỏ hàng." : ""}</span>
              <Link className="shop-look-link shop-look-detail" to={`/products/${product.id}`}>Xem chi tiết sản phẩm <span aria-hidden="true">→</span></Link>
            </div>}
          </>}
        </div>
      </div>
    </section>
  );
}
