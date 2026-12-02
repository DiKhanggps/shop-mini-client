const PARTNERS = [
  {
    name: "MUJI LABO",
    role: "Nghiên cứu & Thiết kế",
    logo: (
      <svg viewBox="0 0 140 36" fill="none" aria-hidden="true">
        <rect x="2" y="4" width="28" height="28" rx="2" fill="currentColor" />
        <text x="16" y="23" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
          無印
        </text>
        <text x="40" y="23" fill="currentColor" fontSize="14" fontWeight="800" letterSpacing="1.5">
          MUJI LABO
        </text>
      </svg>
    ),
  },
  {
    name: "RYOHIN KEIKAKU",
    role: "Tiêu chuẩn chất lượng",
    logo: (
      <svg viewBox="0 0 160 36" fill="none" aria-hidden="true">
        <circle cx="16" cy="18" r="12" stroke="currentColor" strokeWidth="2.2" />
        <path d="M11 18h10M16 13v10" stroke="currentColor" strokeWidth="2" />
        <text x="36" y="22" fill="currentColor" fontSize="12.5" fontWeight="800" letterSpacing="1">
          RYOHIN
        </text>
      </svg>
    ),
  },
  {
    name: "YAMATO",
    role: "Vận chuyển toàn quốc",
    logo: (
      <svg viewBox="0 0 150 36" fill="none" aria-hidden="true">
        <path
          d="M6 24h22l4-8h-8l-3-5H9L6 24z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="25" r="2.5" fill="currentColor" />
        <circle cx="24" cy="25" r="2.5" fill="currentColor" />
        <text x="40" y="23" fill="currentColor" fontSize="14" fontWeight="800" letterSpacing="1.2">
          YAMATO
        </text>
      </svg>
    ),
  },
  {
    name: "IMABARI",
    role: "Chất liệu bông hữu cơ",
    logo: (
      <svg viewBox="0 0 150 36" fill="none" aria-hidden="true">
        <circle cx="13" cy="18" r="7" stroke="currentColor" strokeWidth="2" />
        <circle cx="23" cy="18" r="7" stroke="currentColor" strokeWidth="2" />
        <text x="38" y="23" fill="currentColor" fontSize="14" fontWeight="800" letterSpacing="1.5">
          IMABARI
        </text>
      </svg>
    ),
  },
  {
    name: "HASAMI",
    role: "Gốm sứ thủ công",
    logo: (
      <svg viewBox="0 0 145 36" fill="none" aria-hidden="true">
        <path
          d="M10 11h16l-2 14H12L10 11z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M8 11h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <text x="36" y="23" fill="currentColor" fontSize="14" fontWeight="800" letterSpacing="1.5">
          HASAMI
        </text>
      </svg>
    ),
  },
  {
    name: "VNPAY / MOMO",
    role: "Thanh toán không tiền mặt",
    logo: (
      <svg viewBox="0 0 150 36" fill="none" aria-hidden="true">
        <rect x="6" y="9" width="24" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
        <line x1="6" y1="15" x2="30" y2="15" stroke="currentColor" strokeWidth="2" />
        <text x="38" y="23" fill="currentColor" fontSize="13.5" fontWeight="800" letterSpacing="1">
          VNPAY
        </text>
      </svg>
    ),
  },
];

export default function Partners() {
  return (
    <section className="partners-section" aria-label="Đối tác đồng hành">
      <div className="partners-head">
        <span className="partners-eyebrow">HỆ SINH THÁI ĐỒNG HÀNH</span>
        <h2>Đối tác &amp; Tiêu chuẩn chất liệu</h2>
      </div>

      <div className="partners-grid">
        {PARTNERS.map((partner) => (
          <div key={partner.name} className="partner-card" title={partner.name}>
            <div className="partner-img-wrap">{partner.logo}</div>
            <span className="partner-role">{partner.role}</span>
          </div>
        ))}
      </div>
    </section>
  );
}