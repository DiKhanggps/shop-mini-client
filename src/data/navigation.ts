export type MegaMenuGroup = {
  title: string;
  targetCategory?: string;
  keyword?: string;
  items: { label: string; targetCategory?: string; keyword?: string }[];
};

export type NavMenuItem = {
  id: string;
  label: string;
  targetCategory?: string;
  tag?: "new" | "bestseller";
  columns?: MegaMenuGroup[];
  highlights?: { label: string; tag?: "new" | "bestseller"; targetCategory?: string }[];
};

export const MEGA_NAV_ITEMS: NavMenuItem[] = [
  {
    id: "new",
    label: "Hàng Mới",
    tag: "new",
  },
  {
    id: "bestseller",
    label: "Bán Chạy",
    tag: "bestseller",
  },
  {
    id: "clothing",
    label: "Quần áo",
    targetCategory: "Phòng tắm",
    columns: [
      {
        title: "Trang Phục Mặc Nhà",
        targetCategory: "Phòng tắm",
        items: [
          { label: "Áo Choàng Tắm Vải Xô", keyword: "Áo choàng" },
          { label: "Đồ Mặc Nhà Cotton Hữu Cơ", targetCategory: "Phòng tắm" },
          { label: "Quần Áo Vải Lanh Thoáng Mát", targetCategory: "Phòng tắm" },
        ],
      },
      {
        title: "Phụ Kiện & Dép",
        items: [
          { label: "Dép Đi Trong Nhà", keyword: "Dép" },
          { label: "Túi Vải Canvas", keyword: "Túi" },
          { label: "Tất & Khăn Choàng", targetCategory: "Phòng tắm" },
        ],
      },
      {
        title: "Chất Liệu Đặc Trưng",
        items: [
          { label: "Vải Xô Hữu Cơ 2 Lớp", keyword: "Áo choàng" },
          { label: "Cotton Dệt Kim Co Giãn", keyword: "Áo gối" },
        ],
      },
    ],
    highlights: [
      { label: "ƯU ĐÃI ĐẶC BIỆT" },
      { label: "Hàng Mới", tag: "new" },
      { label: "Bán Chạy", tag: "bestseller" },
    ],
  },
  {
    id: "beauty",
    label: "Làm Đẹp",
    targetCategory: "Gia dụng",
    columns: [
      {
        title: "Sản Phẩm Làm Đẹp",
        items: [
          { label: "Chăm Sóc Da", keyword: "tinh dầu" },
          { label: "Chăm Sóc Toàn Thân", targetCategory: "Phòng tắm" },
          { label: "Chăm Sóc Răng Miệng", targetCategory: "Phòng tắm" },
        ],
      },
      {
        title: "Phụ Kiện Trang Điểm",
        items: [
          { label: "Hộp Đựng Đồ Trang Điểm", targetCategory: "Gia dụng" },
          { label: "Đồ Trang Điểm", targetCategory: "Gia dụng" },
        ],
      },
      {
        title: "Sản Phẩm Làm Sạch",
        items: [
          { label: "Bông Tẩy Trang", targetCategory: "Phòng tắm" },
          { label: "Sản Phẩm Làm Sạch", targetCategory: "Phòng tắm" },
        ],
      },
      {
        title: "Chăm Sóc Tóc",
        items: [
          { label: "Dầu Gội & Dầu Xả" },
          { label: "Phụ Kiện" },
        ],
      },
      {
        title: "Dòng Dưỡng Da Nhạy Cảm",
        items: [],
      },
      {
        title: "Tinh Chất Dưỡng Da Đậm Đặc",
        items: [],
      },
      {
        title: "Dòng Sản Phẩm Tinh Dầu Tự Nhiên",
        keyword: "tinh dầu",
        items: [],
      },
      {
        title: "Makeup Made In Japan",
        items: [],
      },
    ],
    highlights: [
      { label: "ƯU ĐÃI ĐẶC BIỆT" },
      { label: "Hàng Mới", tag: "new" },
      { label: "Bán Chạy", tag: "bestseller" },
    ],
  },
  {
    id: "home-living",
    label: "Nhà Cửa Đời Sống",
    targetCategory: "Nội thất",
    columns: [
      {
        title: "Nội Thất Thư Giãn",
        targetCategory: "Nội thất",
        items: [
          { label: "Ghế Bập Bênh Thư Giãn", keyword: "Ghế bập bênh" },
          { label: "Ghế Ngồi Bệt Tựa Lưng", keyword: "Ghế ngồi bệt" },
          { label: "Sofa Thư Giãn Hạt Xốp", keyword: "Sofa" },
          { label: "Thảm Trải Sàn Dệt Thủ Công", keyword: "Thảm trải sàn" },
        ],
      },
      {
        title: "Phòng Ngủ & Phòng Tắm",
        targetCategory: "Phòng tắm",
        items: [
          { label: "Áo Gối Cotton Dệt Kim", keyword: "Áo gối" },
          { label: "Khăn Dệt Tổ Ong Đa Năng", keyword: "Khăn dệt" },
          { label: "Thảm Chùi Chân Nhà Tắm", keyword: "Thảm chùi chân" },
        ],
      },
      {
        title: "Thiết Bị Gia Dụng & Hương Thơm",
        targetCategory: "Gia dụng",
        items: [
          { label: "Máy Khuếch Tán Tinh Dầu", keyword: "Máy khuếch tán" },
          { label: "Quạt Đối Lưu Không Khí", keyword: "Quạt đối lưu" },
        ],
      },
    ],
    highlights: [
      { label: "ƯU ĐÃI ĐẶC BIỆT" },
      { label: "Hàng Mới", tag: "new" },
      { label: "Bán Chạy", tag: "bestseller" },
    ],
  },
  {
    id: "food",
    label: "Thực Phẩm",
    targetCategory: "Thực phẩm",
    columns: [
      {
        title: "Bánh Kẹo & Sôcôla",
        targetCategory: "Thực phẩm",
        items: [
          { label: "Sôcôla Đen Phủ Hạt Điều", keyword: "Sôcôla Đen" },
          { label: "Sôcôla Tiramisu", keyword: "Tiramisu" },
          { label: "Sôcôla Yuzu Thanh Yên", keyword: "Yuzu" },
        ],
      },
      {
        title: "Trà & Đồ Uống",
        targetCategory: "Thực phẩm",
        items: [
          { label: "Trà Thảo Mộc Nhật Bản", targetCategory: "Thực phẩm" },
          { label: "Bánh Quy Dùng Kèm Trà", targetCategory: "Thực phẩm" },
        ],
      },
      {
        title: "Thực Phẩm Chế Biến Sẵn",
        targetCategory: "Thực phẩm",
        items: [
          { label: "Cà Ri Nhật Bản", targetCategory: "Thực phẩm" },
          { label: "Súp Ăn Liền Tiện Lợi", targetCategory: "Thực phẩm" },
        ],
      },
    ],
    highlights: [
      { label: "ƯU ĐÃI ĐẶC BIỆT" },
      { label: "Hàng Mới", tag: "new" },
      { label: "Bán Chạy", tag: "bestseller" },
    ],
  },
];