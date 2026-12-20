import type { Data } from "./engine";
const star: Record<string, string> = {
  "Tử Vi": "khả năng điều phối và chịu trách nhiệm khi quyết định chung",
  "Thiên Cơ": "quan sát, lập kế hoạch và xoay xở khi điều kiện thay đổi",
  "Thái Dương": "tinh thần dẫn dắt và chia sẻ công khai",
  "Vũ Khúc": "kỷ luật, khả năng quản lý nguồn lực và chú ý con số",
  "Thiên Đồng": "sự linh hoạt, nhu cầu kết nối và cảm giác dễ chịu",
  "Liêm Trinh": "ranh giới, nguyên tắc và cách xử lý xung đột",
  "Thiên Phủ": "việc gìn giữ nguồn lực và xây nền tảng ổn định",
  "Thái Âm": "suy xét thầm lặng và chăm sóc đời sống riêng",
  "Tham Lang": "sự tò mò, giao tiếp rộng và khả năng sáng tạo",
  "Cự Môn": "lập luận, đặt câu hỏi và diễn đạt khác biệt",
  "Thiên Tướng": "sự công tâm và vai trò hỗ trợ người khác",
  "Thiên Lương": "trách nhiệm bảo vệ và truyền lại kinh nghiệm",
  "Thất Sát": "quyết đoán khi gặp thử thách và xu hướng tự chủ",
  "Phá Quân": "thử cách làm mới, thay đổi cấu trúc đã quen",
};
export const focus: Record<string, string> = {
  Mệnh: "cách bạn tự quyết và thể hiện mình",
  "Phụ Mẫu": "trao đổi giữa các thế hệ",
  "Phúc Đức": "nếp nhà và những điều giúp bạn an tâm",
  "Điền Trạch": "không gian sống và cảm giác ổn định",
  "Quan Lộc": "vai trò, môi trường và nhịp làm việc",
  "Nô Bộc": "cách phối hợp với bạn bè, cộng sự",
  "Thiên Di": "cách thích nghi khi đi xa hoặc đổi môi trường",
  "Tật Ách": "thói quen nghỉ ngơi và nhận biết giới hạn bản thân",
  "Tài Bạch": "thói quen sử dụng và tích lũy nguồn lực",
  "Tử Tức": "sự chăm sóc và việc dìu dắt thế hệ sau",
  "Phu Thê": "cách chia sẻ trách nhiệm và lắng nghe nhau",
  "Huynh Đệ": "quan hệ với anh chị em và người ngang hàng",
};
export function explain(d: Data, index: number) {
  const p = d.z.palaces[index],
    op = d.z.palaces[(index + 6) % 12],
    maj = p.stars.filter((s) => s.kind === "major");
  return [
    "Cung " + p.name + " gợi chủ đề " + focus[p.name] + ".",
    !maj.length
      ? "Cung vô chính diệu, có thể đọc thêm chính tinh ở cung " +
        op.name +
        " đối diện."
      : "",
    ...(maj.length ? maj : op.stars.filter((s) => s.kind === "major")).map(
      (s) => s.name + " thường được gắn với " + star[s.name] + ".",
    ),
    p.tuan || p.triet
      ? "Có " +
        [p.tuan ? "Tuần" : "", p.triet ? "Triệt" : ""]
          .filter(Boolean)
          .join(" và ") +
        " án cung. Theo truyền thống, nên xét thêm hoàn cảnh làm chậm hoặc đổi hướng biểu hiện của các sao."
      : "",
  ].join(" ");
}
export const numberLore = [
  "",
  "Tự chủ, khởi xướng. Hãy dành chỗ cho ý kiến khác.",
  "Lắng nghe, kết nối. Tập gọi tên nhu cầu của bản thân.",
  "Diễn đạt, sáng tạo. Thử hoàn thành một ý tưởng nhỏ.",
  "Xây nếp và tổ chức. Để một khoảng trống trong lịch.",
  "Khám phá, thay đổi. Đặt một giới hạn trước khi thử điều mới.",
  "Chăm sóc, cam kết. Chia sẻ trách nhiệm thay vì nhận hết.",
  "Đào sâu, chiêm nghiệm. Hãy kiểm tra một giả định bằng trải nghiệm.",
  "Quản trị và mục tiêu. Chọn cách đo tiến độ phù hợp.",
  "Bao dung, khép lại. Nhìn lại điều đã học trước khi bắt đầu.",
];
export const lore = (n: number) =>
  (
    ({
      11: "Trực giác và cảm hứng. Kiểm chứng cảm nhận qua đối thoại.",
      22: "Biến tầm nhìn thành kế hoạch có bước nhỏ.",
      33: "Sẻ chia, hướng dẫn và giữ giới hạn cá nhân.",
    }) as Record<number, string>
  )[n] || numberLore[n];
export const colors = [
  "Xanh lá, xanh rêu · cây xanh",
  "Đỏ, cam, tím · đèn ấm",
  "Vàng đất, nâu · đồ gốm",
  "Trắng, bạc · kim loại",
  "Xanh biển, đen · thủy tinh",
];
export const names = [
  ["Lâm", "Trúc", "Mai", "Tùng", "Thảo", "Bách"],
  ["Minh", "Dương", "Nhật", "Ánh", "Hạ", "Quang"],
  ["Sơn", "Thạch", "Điền", "Châu", "Sa", "Ngọc"],
  ["Kim", "Ngân", "Chung", "Cương", "Xuyến", "Khánh"],
  ["Hà", "Giang", "Hải", "Vũ", "Thủy", "Tuyền"],
];
export const advice =
  "Khởi đầu bằng một việc chủ động|Đón nhận trợ giúp và bồi đắp nền tảng|Tháo từng nút thắt lúc mới bắt đầu|Hỏi người có kinh nghiệm trước khi kết luận|Chờ đủ điều kiện, chuẩn bị trong lúc chờ|Làm rõ bất đồng trước khi tranh luận|Phân vai và giữ kỷ luật chung|Tìm đồng minh có giá trị tương hợp|Tích lũy từng chút một|Bước thận trọng, tôn trọng giới hạn|Tận dụng lúc thuận để kết nối|Khi bế tắc hãy củng cố bên trong|Tìm điểm chung để hợp tác|Chia sẻ điều đang dư dả|Giữ thái độ khiêm nhường|Tạo hứng khởi nhưng vẫn có kế hoạch|Đi theo điều phù hợp với hoàn cảnh|Sửa một thói quen tồn đọng|Chủ động đến gần điều cần hiểu|Quan sát đủ lâu trước khi hành động|Xử lý trở ngại một cách công bằng|Chăm chút hình thức vừa đủ|Buông phần đã suy yếu|Quay về mục tiêu cốt lõi|Giữ động cơ ngay thẳng|Rèn năng lực trước bước lớn|Chọn điều nuôi dưỡng mình|Chia tải khi sức chịu đựng tới hạn|Giữ nguyên tắc khi gặp hiểm trở|Tìm điều soi sáng cho quyết định|Lắng nghe tín hiệu từ hai phía|Duy trì nhịp bền vững|Biết lúc nào cần lùi|Dùng sức mạnh có chừng mực|Tiến từng bước sáng rõ|Giữ điều quan trọng trong lúc khó|Sắp xếp lại trách nhiệm trong nhà|Tôn trọng khác biệt|Đổi đường khi gặp trở ngại|Gỡ căng thẳng còn sót lại|Bớt điều thừa để giữ phần thiết yếu|Chia sẻ lợi ích khi phát triển|Nói rõ điều cần chấm dứt|Xem kỹ đề nghị bất ngờ|Tập hợp người cùng mục đích|Kiên nhẫn đi lên|Tiết kiệm sức khi bị giới hạn|Chăm nguồn lực dùng chung|Đổi mới khi thời điểm chín muồi|Chuyển nguyên liệu thành giá trị|Lấy lại bình tĩnh sau bất ngờ|Biết dừng để nhìn rõ|Phát triển theo trình tự|Làm rõ vai trò trong quan hệ|Dùng thời sung túc có ý thức|Giữ sự linh hoạt nơi xa lạ|Thay đổi nhẹ nhàng và liên tục|Chia sẻ niềm vui chân thành|Tháo rào cản giao tiếp|Đặt giới hạn có thể duy trì|Giữ lời và tạo tin cậy|Làm kỹ việc nhỏ|Kiểm tra lại sau khi hoàn tất|Hoàn thiện bước cuối một cách thận trọng".split(
    "|",
  );
export const major =
  "Kẻ Khờ|Nhà Ảo Thuật|Nữ Tư Tế|Hoàng Hậu|Hoàng Đế|Giáo Hoàng|Đôi Tình Nhân|Cỗ Xe|Sức Mạnh|Ẩn Sĩ|Bánh Xe Số Phận|Công Lý|Người Treo Ngược|Cái Chết|Tiết Chế|Ác Quỷ|Tòa Tháp|Ngôi Sao|Mặt Trăng|Mặt Trời|Phán Xét|Thế Giới".split(
    "|",
  );
const themes =
  "Khởi hành|Chủ động|Trực giác|Nuôi dưỡng|Trật tự|Truyền thống|Lựa chọn|Định hướng|Kiên nhẫn|Chiêm nghiệm|Biến chuyển|Công bằng|Đổi góc nhìn|Kết thúc một giai đoạn|Cân bằng|Ràng buộc|Phá vỡ khuôn cũ|Hy vọng|Điều chưa rõ|Niềm vui|Tự đánh giá|Trọn vẹn".split(
    "|",
  );
export const deck = [
  ...major.map((name, i) => ({ name, text: themes[i] })),
  ...["Gậy", "Cốc", "Kiếm", "Tiền"].flatMap((suit, s) =>
    "Át Hai Ba Bốn Năm Sáu Bảy Tám Chín Mười TiểuĐồng KỵSĩ HoàngHậu Vua"
      .split(" ")
      .map((rank, i) => ({
        name: rank.replace(/(.)([ĐSH])/, "$1 $2") + " " + suit,
        text:
          "Khởi đầu|Lựa chọn|Cộng tác|Ổn định|Thử thách|Chia sẻ|Đánh giá|Rèn luyện|Chiêm nghiệm|Hoàn thành|Học hỏi|Hành động|Chăm sóc|Làm chủ".split(
            "|",
          )[i] +
          " trong " +
          ["sáng tạo", "tình cảm", "tư duy", "đời sống vật chất"][s],
      })),
  ),
];
export function draw() {
  const cards = deck.slice();
  return Array.from({ length: 3 }, () => ({
    ...cards.splice(Math.floor(Math.random() * cards.length), 1)[0],
    reverse: Math.random() < 0.5,
  }));
}
