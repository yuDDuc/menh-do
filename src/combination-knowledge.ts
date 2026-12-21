import profiles from "./palace-traits.json";
export const sources = {
  chart: "Nhật Nguyệt · vị trí trên lá số gốc",
  book: "Tử Vi Đẩu Số Toàn Thư · quyển I, phần hỏi đáp về các sao",
  minor: "Luận giải các phụ tinh · mục mang tên sao",
  period: "Tử Vi Khảo Luận · Tuần Triệt, Tứ Hóa và bại tinh",
  patterns: "Nhật Nguyệt · điều kiện nhận diện cách cục",
  year: "Vòng Thái Tuế · tham khảo nhóm biểu tượng trên eTuvi",
  scholar: "Vòng Bác Sĩ · tham khảo nghĩa sao trên eTuvi",
  scene: "Mệnh Đồ · tình huống minh họa theo chủ đề cung",
  cycle: "Nhật Nguyệt · vòng Tràng Sinh, diễn giải biểu tượng của Mệnh Đồ",
};
export const pairs = Object.keys(profiles).filter((n) => n.includes("+"));
export const changes = {
  "Hóa Khoa": {
    shift:
      "điều khiến bạn muốn làm tốt còn là mong được tin nhờ năng lực đã chứng minh",
    try: "đưa ra một ví dụ người khác có thể tự kiểm tra",
    risk: "mất nhiều công hoàn thiện chỉ để tránh bị đánh giá",
    private:
      "người khác có thể thấy sự chỉn chu mà ít thấy nỗi lo mình chưa làm đủ tốt",
  },
  "Hóa Quyền": {
    shift:
      "bạn còn muốn được quyết định cách thực hiện và chịu trách nhiệm tới cùng",
    try: "thống nhất ai có thể thay đổi quyết định cuối cùng",
    risk: "lấn sang phần người khác muốn tự quyết",
    private:
      "đằng sau vẻ chắc chắn có thể là nỗi lo phải chịu trách nhiệm cho việc ngoài quyền hạn",
  },
  "Hóa Lộc": {
    shift:
      "bạn còn để ý cơ hội tạo thêm giá trị cho cả những người cùng tham gia",
    try: "hỏi mỗi bên thật sự nhận được điều gì",
    risk: "đồng ý quá sớm khi mới thấy phần có lợi",
    private:
      "sự hào hứng ban đầu có thể che đi băn khoăn liệu công sức của mình có được đáp lại",
  },
  "Hóa Kỵ": {
    shift:
      "chính điều bạn quan tâm cũng có thể khiến bạn vướng bận lâu sau khi người khác đã chuyển sang chuyện mới",
    try: "nói rõ một điều còn băn khoăn thay vì đoán câu trả lời",
    risk: "liên tục xem lại cùng một việc trong khi chưa có thông tin mới",
    private:
      "bề ngoài bạn có thể đã đồng ý nhưng trong lòng vẫn muốn quay lại một chi tiết chưa rõ",
  },
};
export type ComboRule = {
  id: string;
  all: string[];
  any?: string[];
  exclude?: string[];
  places?: string[];
  brightness?: string[];
  effect: string;
  action: string;
  source: string;
};
const book = sources.book,
  minor = sources.minor;
export const rules: ComboRule[] = [
  {
    id: "delegate",
    all: ["Tử Vi"],
    any: ["Tả Phù", "Hữu Bật"],
    effect:
      "Tử Vi nhấn vào người chịu trách nhiệm. Khi có người hỗ trợ, năng lực đó dễ bộc lộ qua cách giao việc và tin vào phần người khác làm, thay vì tự tay kiểm soát từng bước.",
    action: "giao hẳn một phần việc kèm quyền quyết định",
    source: book,
  },
  {
    id: "assist",
    all: ["Tả Phù", "Hữu Bật"],
    effect:
      "Có người cùng làm và có người đứng sau hỗ trợ là hai lợi thế khác nhau. Khi cả hai cùng xuất hiện, việc khó nằm ở chỗ chia rõ trách nhiệm để khỏi chờ nhau.",
    action: "phân biệt người góp ý với người trực tiếp nhận việc",
    source: book,
  },
  {
    id: "write",
    all: ["Văn Xương", "Văn Khúc"],
    effect:
      "Khả năng sắp xếp điều đã học được bổ sung bằng cách diễn đạt hợp với người nghe. Bạn có thể phát hiện chỗ mình chưa hiểu khi thử giải thích lại.",
    action: "viết ra ý chính rồi thử giải thích bằng lời",
    source: book,
  },
  {
    id: "voice",
    all: ["Lưu Hà", "Tấu Thư"],
    effect:
      "Lời nói lưu loát có thêm cách trình bày theo thứ tự. Bạn có thể thuyết phục người nghe nhanh, song cần để họ kịp nêu điều chưa đồng ý.",
    action: "dừng sau ý chính để người nghe phản hồi",
    source: minor,
  },
  {
    id: "authority",
    all: ["Thiên Phủ"],
    any: ["Tả Phù", "Hữu Bật", "Văn Xương", "Văn Khúc"],
    effect:
      "Việc giữ gìn nguồn lực có thêm sự hỗ trợ về tổ chức. Thứ đáng thử là một cách ghi chép để người khác cũng có thể tiếp quản khi bạn vắng mặt.",
    action: "bàn giao cả thông tin lẫn trách nhiệm",
    source: book,
  },
  {
    id: "travel",
    all: ["Lộc Tồn", "Thiên Mã"],
    places: ["Tài Bạch", "Mệnh", "Quan Lộc", "Thiên Di"],
    exclude: ["Tuần", "Triệt"],
    effect:
      "Một bên muốn giữ phần đã có, bên kia tìm cơ hội qua dịch chuyển. Điểm cần cân nhắc là giá trị còn giữ được sau khi tính công sức thay đổi.",
    action: "so phần có thể giữ lại trước và sau khi đổi cách làm",
    source: "Tử Vi Đẩu Số Tân Biên · Lộc, Mã",
  },
  {
    id: "brake",
    all: ["Thiên Mã"],
    any: ["Tuần", "Triệt"],
    places: ["Mệnh"],
    effect:
      "Thiên Mã thường được đọc qua sự dịch chuyển. Gặp dấu hiệu cản trở, đi nhiều chưa chắc giúp tiến nhanh. Hãy xem điều kiện nào còn thiếu ở nơi mình định đến.",
    action: "kiểm tra nơi đến trước khi rời chỗ cũ",
    source: sources.patterns,
  },
  {
    id: "calm",
    all: ["Thiên Đồng"],
    any: ["Tả Phù", "Hữu Bật", "Thiên Khôi", "Thiên Việt"],
    effect:
      "Mong muốn giữ hòa khí có thêm một cách thực hiện cụ thể. Bạn có thể nhờ người cùng lắng nghe và chia phần khó, thay vì nhường hết để mọi chuyện yên.",
    action: "tìm người có thể chia sẻ một phần trách nhiệm",
    source: book,
  },
  {
    id: "supportLead",
    all: ["Tử Vi", "Tả Phù", "Hữu Bật"],
    effect:
      "Khi cả hai vai trò trợ giúp cùng có mặt bên người điều phối, bạn có thể dành sức cho việc xác định hướng đi. Rủi ro là mặc định người khác đã hiểu ý mà không thống nhất trước.",
    action: "để một người thực hiện và một người rà lại kết quả",
    source: book,
  },
  {
    id: "sun",
    all: ["Thái Dương"],
    any: ["Văn Xương", "Văn Khúc"],
    brightness: ["Miếu", "Vượng", "Đắc"],
    effect:
      "Ý muốn chia sẻ công khai được hỗ trợ bởi khả năng trình bày điều đã học. Một ví dụ dễ hiểu có thể hữu ích hơn một lời khẳng định chắc chắn.",
    action: "cho người khác thử lại cách làm mình vừa giải thích",
    source: book,
  },
];
export const special: Record<string, string> = {
  "Sát Phá Lang":
    "Sự quyết đoán, ý muốn đổi cách làm và sức hút của trải nghiệm mới xuất hiện ở các phần liên quan. Hãy phân biệt đổi vì có lý do với đổi vì đã chán.",
  "Cơ Nguyệt Đồng Lương":
    "Cùng với khả năng xoay xở còn có nhu cầu yên ổn và nâng đỡ người khác. Một thay đổi có thời gian chuẩn bị có thể hợp hơn việc đổi mọi thứ cùng lúc.",
  "Tử Phủ Vũ Tướng":
    "Khi bàn chuyện tổ chức, hãy nhìn cả cách chịu trách nhiệm và cách duy trì nguồn lực. Đây là tên nhóm theo quy ước của Nhật Nguyệt, không hàm ý cả bốn sao cùng ở một ô.",
  "Phụ Bật củng chủ":
    "Người đứng ra quyết định còn có các vị trí hỗ trợ ở những cung liên quan. Việc chọn đúng người cùng làm quan trọng ngang với chọn hướng đi.",
  "Toạ quý hướng quý":
    "Một đầu mối hỗ trợ ở ngay bên bạn và một đầu mối ở môi trường bên ngoài. Thử hỏi người quen cách tiếp cận một người có kinh nghiệm khác mình.",
  "Khoa Quyền Lộc củng":
    "Năng lực được công nhận, quyền quyết định và cơ hội hưởng thành quả có thể gắn với nhau. Hãy kiểm tra xem trách nhiệm được giao đã đi cùng quyền hạn và quyền lợi chưa.",
  "Lộc phùng lưỡng sát":
    "Cơ hội giữ được nguồn lực đi kèm dấu hiệu gián đoạn. Vì vậy cần xem phần nào có thể dùng thật, chưa nên tính hết phần mới được hứa.",
  "Phủ Tướng triều viên":
    "Cách dùng nguồn lực và cách chia trách nhiệm bổ sung cho nhau. Công việc có thể dễ thu xếp hơn khi người kiểm soát chi phí cũng hiểu khó khăn của người thực hiện.",
  "Xương Khúc đồng hội":
    "Việc học và diễn đạt bổ sung cho nhau dù hai sao có thể ở các cung khác nhau. Thử trình bày lại để tìm ra chỗ mình còn chưa hiểu.",
  "Tả Hữu đồng hội":
    "Có thể đối chiếu hai kiểu giúp đỡ, người cùng làm và người tạo điều kiện. Không nên coi hai vai trò này là một.",
  "Không Kiếp đồng hội":
    "Cần xét cả điều kiện chưa chắc chắn lẫn tổn thất nếu kế hoạch bị ngắt. Một phương án thay thế chỉ hữu ích khi có người thực hiện được.",
  "Quyền Lộc sinh phùng":
    "Cơ hội nhận thêm lợi ích đi cùng trách nhiệm. Hãy hỏi quyền tự quyết thực sự được mở rộng đến đâu.",
  "Nhật Nguyệt giáp Tài":
    "Khi cân nhắc tiền bạc, cần xem cả phần người khác thấy lẫn phần riêng mình cần giữ.",
  "Hình Tù giáp Ấn":
    "Quy tắc và tính kỷ luật cùng nổi lên. Một giới hạn rõ có ích, nhưng cách áp dụng quá cứng dễ gây xung đột.",
};
