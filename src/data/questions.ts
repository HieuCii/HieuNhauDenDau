import type {
  CustomQuestionData,
  DifficultyMode,
  Question,
  QuestionCategory,
} from '../types/game'

export const CATEGORY_META: Record<
  QuestionCategory,
  { label: string; description: string; badgeClass: string }
> = {
  personality: {
    label: 'Tính cách & Quan điểm',
    description: 'Cách ra quyết định, xử lý áp lực, góc nhìn sống',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  hobbies: {
    label: 'Gu sống & Giải trí',
    description: 'Ăn uống, du lịch, chi tiêu, cách nghỉ ngơi',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-200',
  },
  habits: {
    label: 'Thói quen hằng ngày',
    description: 'Giờ giấc, làm việc, dùng điện thoại, sinh hoạt',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  fun: {
    label: 'Ứng xử & Mối quan hệ',
    description: 'Giao tiếp, xử lý tình huống thực tế, tình bạn',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
}

export const DIFFICULTY_META: Record<
  DifficultyMode,
  { label: string; description: string }
> = {
  normal: {
    label: 'Vừa phải',
    description: 'Pha trộn câu quen thuộc & câu sâu, gợi ý dễ dần',
  },
  hard: {
    label: 'Khó đoán',
    description: 'Ưu tiên câu tâm lý thực tế & thói quen ít người để ý',
  },
  mindbend: {
    label: 'Hack não',
    description: 'Chỉ lấy câu khó đoán + xáo trộn ngẫu nhiên thứ tự gợi ý',
  },
}

export const QUESTION_BANK: Question[] = [
  // ================= TIER 1: TRẮC NGHIỆM THỰC TẾ =================
  // --- Easy / Quen thuộc ---
  {
    id: 'p-night-owl',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Nhịp sinh học hằng ngày của bạn nghiêng về kiểu nào?',
    options: ['Thức khuya làm việc/giải trí', 'Ngủ sớm, dậy sớm năng lượng', 'Linh hoạt tùy lịch từng ngày'],
    clueTemplate: (a) => `Nhịp sinh học hằng ngày của người này là: "${a}".`,
  },
  {
    id: 'p-intro-extro',
    category: 'personality',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Khi tham gia buổi tụ tập có nhiều người mới, bạn thường thế nào?',
    options: [
      'Chủ động bắt chuyện, làm quen khá nhanh',
      'Chỉ nói nhiều khi ở cạnh nhóm đã thân',
      'Ngồi lắng nghe và quan sát là chính',
    ],
    clueTemplate: (a) => `Khi tụ tập nơi đông người, người này thường: "${a}".`,
  },
  {
    id: 'p-travel-style',
    category: 'hobbies',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Khi đi du lịch, phong cách của bạn là gì?',
    options: [
      'Lên lịch trình chi tiết điểm đi, quán ăn trước',
      'Đi tự do, tới nơi thấy gì hay thì ghé',
      'Ưu tiên nghỉ dưỡng thư giãn, không chạy lịch dày',
    ],
    clueTemplate: (a) => `Phong cách đi du lịch của người này là: "${a}".`,
  },
  {
    id: 'h-drink',
    category: 'hobbies',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Loại đồ uống bạn gọi nhiều nhất khi ra quán?',
    options: ['Cà phê', 'Trà sữa', 'Trà trái cây / Nước ép', 'Nước lọc / Trà đá đơn giản'],
    clueTemplate: (a) => `Đồ uống người này gọi thường xuyên nhất là: "${a}".`,
  },
  {
    id: 'h-weekend',
    category: 'hobbies',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Một ngày cuối tuần rảnh hoàn toàn, bạn thích làm gì nhất?',
    options: [
      'Ở nhà nghỉ ngơi, ngủ bù hoặc xem phim',
      'Hẹn bạn bè đi ăn uống, cà phê trò chuyện',
      'Đi chơi xa hoặc đổi gió ngoài trời',
      'Tranh thủ dọn dẹp, mua sắm hoặc làm việc cá nhân',
    ],
    clueTemplate: (a) => `Ngày cuối tuần lý tưởng của người này là: "${a}".`,
  },
  {
    id: 'hb-phone-battery',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Điện thoại còn khoảng bao nhiêu % pin thì bạn bắt đầu đi sạc?',
    options: ['Dưới 50% là muốn cắm sạc rồi', 'Khoảng 15% – 25%', 'Dưới 10% thậm chí gần sập nguồn'],
    clueTemplate: (a) => `Thói quen sạc pin điện thoại của người này: "${a}".`,
  },
  {
    id: 'hb-reply-msg',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Thói quen trả lời tin nhắn không quá gấp của bạn?',
    options: [
      'Trả lời gần như ngay khi thấy thông báo',
      'Đọc xong để đó, lát rảnh mới trả lời (đôi khi quên)',
      'Gom cuối ngày mới mở ra trả lời một lượt',
    ],
    clueTemplate: (a) => `Với các tin nhắn thông thường, người này hay: "${a}".`,
  },
  {
    id: 'h-media-habit',
    category: 'hobbies',
    type: 'choice',
    tier: 1,
    difficulty: 'easy',
    prompt: 'Khi rảnh 30 phút, bạn thường mở nội dung gì đầu tiên?',
    options: [
      'Video ngắn (TikTok, Reels, Shorts)',
      'YouTube video dài hoặc Podcast',
      'Đọc tin tức, bài viết hoặc sách',
      'Chơi game hoặc nhắn tin với bạn bè',
    ],
    clueTemplate: (a) => `Khi có 30 phút rảnh, người này thường chọn: "${a}".`,
  },

  // --- Hard / Thực tế, sâu sắc, dễ đoán nhầm ---
  {
    id: 'p-misunderstood',
    category: 'personality',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi bị người khác hiểu lầm không đúng sự thật, phản ứng thật của bạn là gì?',
    options: [
      'Giải thích ngay lập tức cho rõ ràng',
      'Im lặng bỏ qua, không muốn tranh cãi',
      'Đợi hai bên bình tĩnh rồi mới nói chuyện riêng',
      'Hỏi ngược lại xem họ nghe từ đâu rồi mới giải thích',
    ],
    clueTemplate: (a) => `Khi bị hiểu lầm, cách xử lý của người này là: "${a}".`,
  },
  {
    id: 'p-first-impression',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Điều gì ở người mới gặp lần đầu khiến bạn để ý và nhớ lâu nhất?',
    options: [
      'Cách nói chuyện và thái độ cư xử',
      'Giọng nói và nhịp điệu khi nói',
      'Trang phục và sự chỉn chu bên ngoài',
      'Ánh mắt và biểu cảm khuôn mặt',
    ],
    clueTemplate: (a) => `Khi mới gặp ai đó lần đầu, người này để ý nhất đến: "${a}".`,
  },
  {
    id: 'p-stress-coping',
    category: 'personality',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi gặp áp lực lớn trong công việc hoặc học tập, bạn thường làm gì trước?',
    options: [
      'Ở một mình yên tĩnh để tự sắp xếp lại suy nghĩ',
      'Tìm một người tin tưởng để tâm sự cho nhẹ đầu',
      'Đi ăn ngon, đi dạo hoặc tập thể dục để xả căng thẳng',
      'Viết danh sách việc cần làm rồi giải quyết từng phần nhỏ',
    ],
    clueTemplate: (a) => `Khi chịu áp lực lớn, người này thường chọn cách: "${a}".`,
  },
  {
    id: 'p-money-style',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Cách quản lý chi tiêu cá nhân nào giống bạn nhất?',
    options: [
      'Ghi chép hoặc chia ngân sách từng khoản khá rõ ràng',
      'Không ghi chép nhưng luôn giữ khoản tiết kiệm cố định',
      'Chi tiêu khá thoải mái, ít khi tính toán chi tiết',
      'Rất tiết kiệm chuyện vặt, chỉ chi mạnh cho thứ thật sự đáng',
    ],
    clueTemplate: (a) => `Phong cách quản lý tài chính cá nhân của người này: "${a}".`,
  },
  {
    id: 'f-conflict',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi hai người bạn trong nhóm có mâu thuẫn, bạn thường ứng xử thế nào?',
    options: [
      'Thẳng thắn phân tích đúng sai cho cả hai thấy',
      'Khéo léo làm cầu nối giúp hai bên nói chuyện lại',
      'Lắng nghe cả hai nhưng giữ thái độ trung lập',
      'Không xen vào, để hai người tự giải quyết với nhau',
    ],
    clueTemplate: (a) => `Khi bạn bè có mâu thuẫn, người này thường: "${a}".`,
  },
  {
    id: 'h-menu-speed',
    category: 'hobbies',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi cầm thực đơn dày ở quán ăn mới, bạn chọn món theo kiểu nào?',
    options: [
      'Lướt nhanh rồi chốt gọn món mình thấy hấp dẫn',
      'Đọc kỹ cả cuốn nhưng cuối cùng vẫn gọi món quen thuộc',
      'Hỏi nhân viên món đặc trưng / bán chạy nhất',
      'Đợi người đi cùng chọn rồi gọi giống hoặc ăn chung',
    ],
    clueTemplate: (a) => `Khi chọn món ở quán mới, thói quen của người này là: "${a}".`,
  },
  {
    id: 'f-wrong-order',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Nếu đi ăn quán mà nhân viên mang nhầm món, bạn thường xử lý sao?',
    options: [
      'Báo nhân viên đổi lại đúng món ngay lập tức',
      'Nếu món đó cũng ăn được thì thôi bỏ qua cho nhanh',
      'Hỏi lại nhẹ nhàng xem có bị tính nhầm tiền không',
      'Ngại nói trực tiếp, hay nhờ người đi cùng nhắc hộ',
    ],
    clueTemplate: (a) => `Khi quán mang nhầm món, người này thường: "${a}".`,
  },
  {
    id: 'h-big-purchase',
    category: 'hobbies',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Trước khi mua một món đồ giá trị cao (điện thoại, giày, thiết bị...), bạn thường làm gì?',
    options: [
      'Đọc review, so sánh thông số kỹ nhiều ngày rồi mới mua',
      'Thấy đúng nhu cầu và hợp mắt là quyết định khá nhanh',
      'Hỏi kinh nghiệm bạn bè hoặc người rành lĩnh vực đó',
      'Cho vào giỏ hàng đợi đợt giảm giá mới chốt',
    ],
    clueTemplate: (a) => `Khi mua món đồ giá trị cao, người này có thói quen: "${a}".`,
  },
  {
    id: 'p-teamwork-role',
    category: 'personality',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi làm việc nhóm (học tập hoặc công việc), bạn hay tự nhiên đảm nhận vai trò nào?',
    options: [
      'Người lên kế hoạch, chia việc và theo tiến độ',
      'Người tập trung làm phần chuyên môn chính',
      'Người rà soát chi tiết, chỉnh sửa cho chỉn chu',
      'Người kết nối mọi người và hỗ trợ các phần còn thiếu',
    ],
    clueTemplate: (a) => `Trong làm việc nhóm, vai trò quen thuộc của người này là: "${a}".`,
  },
  {
    id: 'hb-focus-env',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Môi trường nào giúp bạn tập trung học hoặc làm việc hiệu quả nhất?',
    options: [
      'Không gian yên tĩnh tuyệt đối một mình',
      'Quán cà phê có tiếng ồn nhẹ xung quanh',
      'Đeo tai nghe bật nhạc quen thuộc hoặc nhạc không lời',
      'Có người ngồi làm việc cùng để tăng động lực',
    ],
    clueTemplate: (a) => `Người này tập trung làm việc tốt nhất khi ở: "${a}".`,
  },
  {
    id: 'f-compliment',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi nhận được lời khen trực tiếp từ người khác, phản ứng tự nhiên của bạn là gì?',
    options: [
      'Vui vẻ cảm ơn một cách tự nhiên',
      'Hơi ngại, hay nói kiểu "có gì đâu" để giảm nhẹ',
      'Tìm điểm tốt để khen lại đối phương ngay',
      'Cười cảm ơn nhưng trong lòng hơi nghi họ chỉ xã giao',
    ],
    clueTemplate: (a) => `Khi được người khác khen, phản ứng của người này thường là: "${a}".`,
  },
  {
    id: 'hb-alarms',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Sáng mai có lịch quan trọng lúc 7h, bạn đặt báo thức thế nào?',
    options: [
      'Đặt đúng 1 cái, reo là dậy ngay',
      'Đặt 2–3 cái cách nhau 5–10 phút cho chắc',
      'Đặt dày đặc từ 5 cái trở lên mới yên tâm',
      'Thường tự tỉnh giấc trước cả khi chuông reo',
    ],
    clueTemplate: (a) => `Cách đặt báo thức sáng sớm của người này là: "${a}".`,
  },
  {
    id: 'hb-clean-room',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Tình trạng bàn làm việc hoặc góc cá nhân thường ngày của bạn?',
    options: [
      'Luôn gọn gàng, đồ đạc đặt đúng chỗ',
      'Trông hơi bừa nhưng biết chính xác mọi thứ ở đâu',
      'Dọn dẹp gọn gàng vào mỗi cuối tuần',
      'Chỉ tổng vệ sinh khi thấy quá chật hoặc sắp có khách',
    ],
    clueTemplate: (a) => `Góc làm việc/sinh hoạt thường ngày của người này thuộc kiểu: "${a}".`,
  },
  {
    id: 'hb-before-sleep',
    category: 'habits',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: '15 phút trước khi ngủ, bạn thường làm gì nhiều nhất?',
    options: [
      'Lướt điện thoại xem video hoặc đọc tin',
      'Nghĩ về kế hoạch, công việc ngày mai',
      'Nghĩ lại những chuyện đã xảy ra trong ngày',
      'Đặt lưng xuống là ngủ rất nhanh, ít nghĩ ngợi',
    ],
    clueTemplate: (a) => `15 phút trước khi ngủ, người này hay: "${a}".`,
  },
  {
    id: 'f-rumor',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi nghe một tin đồn chưa kiểm chứng về người quen, bạn thường làm gì?',
    options: [
      'Nghe cho biết rồi giữ kín, không bàn tán thêm',
      'Kiểm chứng lại thông tin trước khi tin',
      'Chỉ trao đổi riêng với 1 người cực kỳ thân thiết',
      'Không quan tâm lắm, bỏ qua luôn',
    ],
    clueTemplate: (a) => `Trước tin đồn chưa rõ thực hư, người này thường: "${a}".`,
  },
  {
    id: 'f-cancel-plan',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi một buổi hẹn đi chơi bị hủy sát giờ, cảm giác đầu tiên của bạn là gì?',
    options: [
      'Thấy hơi nhẹ nhõm vì có thêm thời gian nghỉ ở nhà',
      'Khá hụt hẫng và khó chịu vì đã chuẩn bị sẵn',
      'Nhanh chóng đổi kế hoạch, tự đi việc khác hoặc rủ người khác',
      'Bình thường, không thấy phiền lắm',
    ],
    clueTemplate: (a) => `Khi buổi hẹn bị hủy sát giờ, cảm giác đầu tiên của người này là: "${a}".`,
  },
  {
    id: 'f-friendship-value',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Trong một mối quan hệ thân thiết, điều bạn coi trọng nhất là gì?',
    options: [
      'Sự thẳng thắn, có gì góp ý trực tiếp',
      'Sự tôn trọng không gian và ranh giới riêng',
      'Sự tinh tế, quan tâm từ những việc nhỏ',
      'Sự tin cậy, luôn có mặt khi thật sự cần',
    ],
    clueTemplate: (a) => `Trong mối quan hệ thân thiết, người này coi trọng nhất: "${a}".`,
  },
  {
    id: 'p-decision-making',
    category: 'personality',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi đứng trước một quyết định lớn (chuyển việc, học thêm, đầu tư...), bạn dựa vào gì nhất?',
    options: [
      'Phân tích logic, cân đo lợi ích và rủi ro',
      'Trực giác và cảm nhận cá nhân',
      'Tham khảo lời khuyên từ gia đình hoặc người đi trước',
      'Thường suy nghĩ rất lâu, đến sát hạn mới chốt',
    ],
    clueTemplate: (a) => `Khi đưa ra quyết định lớn, người này thiên về: "${a}".`,
  },
  {
    id: 'h-content-genre',
    category: 'hobbies',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Thể loại phim, sách hoặc video bạn hay xem nhất để giải trí?',
    options: [
      'Trinh thám, tâm lý hoặc phim tài liệu thực tế',
      'Kiến thức, kinh doanh, kỹ năng phát triển bản thân',
      'Hài nhẹ nhàng, vlog đời sống, ẩm thực – du lịch',
      'Tình cảm, gia đình hoặc thể thao – âm nhạc',
    ],
    clueTemplate: (a) => `Thể loại nội dung giải trí người này yêu thích nhất là: "${a}".`,
  },
  {
    id: 'f-argue-close',
    category: 'fun',
    type: 'choice',
    tier: 1,
    difficulty: 'hard',
    prompt: 'Khi giận hoặc bất đồng với người rất thân, bạn thường giải quyết thế nào?',
    options: [
      'Muốn nói chuyện thẳng thắn cho xong ngay trong ngày',
      'Cần im lặng 1–2 ngày cho nguôi rồi mới nói',
      'Chủ động làm hòa trước bằng hành động nhỏ',
      'Thường đợi đối phương mở lời trước',
    ],
    clueTemplate: (a) => `Khi bất đồng với người thân thiết, người này thường: "${a}".`,
  },

  // ================= TIER 2: THANG ĐIỂM 1 - 5 THỰC TẾ =================
  // --- Easy ---
  {
    id: 'hb-late-scale',
    category: 'habits',
    type: 'scale',
    tier: 2,
    difficulty: 'easy',
    prompt: 'Mức độ hay đi trễ giờ hẹn của bạn là bao nhiêu?',
    scaleLabels: ['Luôn đúng giờ', 'Rất hay đi trễ'],
    clueTemplate: (a) => `Người này tự chấm mức độ hay đi trễ của mình là ${a}/5.`,
  },
  {
    id: 'hb-shopping-scale',
    category: 'habits',
    type: 'scale',
    tier: 2,
    difficulty: 'easy',
    prompt: 'Mức độ dễ mua sắm online ngoài kế hoạch của bạn?',
    scaleLabels: ['Chỉ mua đúng thứ cần', 'Rất dễ chốt đơn'],
    clueTemplate: (a) => `Mức độ dễ mua sắm online ngoài kế hoạch của người này là ${a}/5.`,
  },
  {
    id: 'p-secret-scale',
    category: 'personality',
    type: 'scale',
    tier: 2,
    difficulty: 'easy',
    prompt: 'Khả năng giữ bí mật cho người khác của bạn ở mức nào?',
    scaleLabels: ['Dễ lỡ lời', 'Rất kín tiếng'],
    clueTemplate: (a) => `Người này tự chấm khả năng giữ bí mật của bản thân là ${a}/5.`,
  },
  {
    id: 'f-spontaneous-scale',
    category: 'fun',
    type: 'scale',
    tier: 2,
    difficulty: 'easy',
    prompt: 'Độ dễ gật đầu khi bạn bè rủ đi ăn/chơi đột xuất phút chót?',
    scaleLabels: ['Thích hẹn trước', 'Rủ là đi ngay'],
    clueTemplate: (a) => `Độ sẵn sàng nhận kèo rủ đột xuất của người này là ${a}/5.`,
  },
  {
    id: 'h-spicy-scale',
    category: 'hobbies',
    type: 'scale',
    tier: 2,
    difficulty: 'easy',
    prompt: 'Khả năng ăn cay của bạn ở mức mấy?',
    scaleLabels: ['Không ăn được cay', 'Ăn rất cay'],
    clueTemplate: (a) => `Khả năng ăn cay của người này là ${a}/5.`,
  },
  {
    id: 'hb-forgetful-scale',
    category: 'habits',
    type: 'scale',
    tier: 2,
    difficulty: 'easy',
    prompt: 'Mức độ hay quên đồ vặt hoặc quên lịch hẹn nhỏ của bạn?',
    scaleLabels: ['Nhớ rất kỹ', 'Hay quên trước quên sau'],
    clueTemplate: (a) => `Người này tự chấm độ hay quên đồ vặt của mình là ${a}/5.`,
  },

  // --- Hard / Tâm lý sâu & tinh tế ---
  {
    id: 'p-overthink-scale',
    category: 'personality',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Mức độ bạn hay suy nghĩ nhiều (overthinking) sau một cuộc trò chuyện hoặc tin nhắn ngắn?',
    scaleLabels: ['Rất ít nghĩ ngợi', 'Hay suy diễn rất nhiều'],
    clueTemplate: (a) => `Mức độ hay suy nghĩ nhiều (overthinking) của người này là ${a}/5.`,
  },
  {
    id: 'p-pokerface-scale',
    category: 'personality',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Khả năng giấu cảm xúc, giữ bình tĩnh bên ngoài dù bên trong đang rất bực hoặc lo?',
    scaleLabels: ['Lộ hết ra mặt', 'Giấu cảm xúc rất giỏi'],
    clueTemplate: (a) => `Khả năng giấu cảm xúc bên ngoài của người này là ${a}/5.`,
  },
  {
    id: 'p-emotional-scale',
    category: 'personality',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Mức độ dễ xúc động khi xem phim hoặc nghe câu chuyện cảm động?',
    scaleLabels: ['Rất khó xúc động', 'Rất dễ rưng rưng'],
    clueTemplate: (a) => `Mức độ dễ xúc động của người này khi xem phim/nghe chuyện buồn là ${a}/5.`,
  },
  {
    id: 'p-alone-recharge-scale',
    category: 'personality',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Bạn cần thời gian ở một mình đến mức nào để hồi phục năng lượng sau ngày dài?',
    scaleLabels: ['Thích ở cạnh mọi người', 'Rất cần không gian riêng'],
    clueTemplate: (a) => `Nhu cầu có thời gian ở một mình để nạp năng lượng của người này là ${a}/5.`,
  },
  {
    id: 'p-perfectionist-scale',
    category: 'personality',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Mức độ cầu toàn, hay để ý tiểu tiết trong công việc và cuộc sống của bạn?',
    scaleLabels: ['Tương đối là được', 'Rất kỹ tính, cầu toàn'],
    clueTemplate: (a) => `Mức độ kỹ tính và cầu toàn của người này là ${a}/5.`,
  },
  {
    id: 'hb-check-lock-scale',
    category: 'habits',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Mức độ hay kiểm tra đi kiểm tra lại khóa cửa, điện, đồ đạc trước khi ra khỏi nhà?',
    scaleLabels: ['Khóa 1 lần là đi', 'Hay quay lại kiểm tra kỹ'],
    clueTemplate: (a) => `Độ hay kiểm tra lại khóa cửa, đồ đạc trước khi ra ngoài của người này là ${a}/5.`,
  },
  {
    id: 'f-say-no-scale',
    category: 'fun',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Bạn thấy khó nói lời "từ chối" khi người khác nhờ vả ở mức độ nào?',
    scaleLabels: ['Từ chối thẳng thắn', 'Rất hay cả nể, ngại từ chối'],
    clueTemplate: (a) => `Mức độ ngại từ chối khi người khác nhờ vả của người này là ${a}/5.`,
  },
  {
    id: 'h-nostalgia-scale',
    category: 'hobbies',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Mức độ hoài niệm, thích lưu giữ ảnh cũ, tin nhắn cũ hoặc kỷ vật của bạn?',
    scaleLabels: ['Ít lưu giữ đồ cũ', 'Giữ rất kỹ kỷ niệm cũ'],
    clueTemplate: (a) => `Mức độ hoài niệm và hay giữ kỷ vật cũ của người này là ${a}/5.`,
  },
  {
    id: 'hb-deadline-scale',
    category: 'habits',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Thói quen làm việc với deadline của bạn nghiêng về phía nào?',
    scaleLabels: ['Làm xong thật sớm', 'Sát hạn mới bùng nổ'],
    clueTemplate: (a) => `Mức độ hay làm việc sát deadline của người này là ${a}/5.`,
  },
  {
    id: 'h-try-new-scale',
    category: 'hobbies',
    type: 'scale',
    tier: 2,
    difficulty: 'hard',
    prompt: 'Mức độ sẵn sàng thử trải nghiệm mới (món ăn lạ, đi du lịch một mình, hoạt động mới)?',
    scaleLabels: ['Thích sự quen thuộc', 'Rất thích trải nghiệm mới'],
    clueTemplate: (a) => `Mức độ thích thử trải nghiệm mới của người này là ${a}/5.`,
  },

  // ================= TIER 3: ĐIỀN NGẮN THỰC TẾ =================
  // --- Easy ---
  {
    id: 'h-hated-food',
    category: 'hobbies',
    type: 'text',
    tier: 3,
    difficulty: 'easy',
    prompt: 'Món ăn hoặc nguyên liệu bạn không thích ăn nhất?',
    placeholder: 'VD: Hành lá, mướp đắng, sầu riêng, nội tạng...',
    clueTemplate: (a) => `Món ăn / nguyên liệu người này không thích nhất là: "${a}".`,
  },
  {
    id: 'hb-always-carry',
    category: 'habits',
    type: 'text',
    tier: 3,
    difficulty: 'easy',
    prompt: 'Một món đồ cá nhân bạn gần như luôn mang theo khi ra khỏi nhà?',
    placeholder: 'VD: Tai nghe, sạc dự phòng, son dưỡng, bình nước...',
    clueTemplate: (a) => `Món đồ người này gần như luôn mang theo bên mình là: "${a}".`,
  },
  {
    id: 'h-fav-dish',
    category: 'hobbies',
    type: 'text',
    tier: 3,
    difficulty: 'easy',
    prompt: 'Một món ăn bạn có thể ăn thường xuyên mà không thấy chán?',
    placeholder: 'VD: Bún bò, phở, cơm tấm, gà rán...',
    clueTemplate: (a) => `Món ăn người này có thể ăn hoài không chán là: "${a}".`,
  },
  {
    id: 'p-three-words',
    category: 'personality',
    type: 'text',
    tier: 3,
    difficulty: 'easy',
    prompt: 'Dùng đúng 3 từ để mô tả chân thật nhất về tính cách của bạn?',
    placeholder: 'VD: Trầm tính, kỹ lưỡng, thẳng thắn...',
    clueTemplate: (a) => `Người này tự mô tả tính cách mình bằng 3 từ: "${a}".`,
  },

  // --- Hard / Thực tế nhưng sâu sắc, khó đoán ---
  {
    id: 'hb-good-habit',
    category: 'habits',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một thói quen tốt bạn đang cố duy trì (hoặc rất muốn rèn luyện năm nay)?',
    placeholder: 'VD: Đọc sách mỗi tối, tập thể dục, ngủ trước 11h...',
    clueTemplate: (a) => `Thói quen tốt người này đang cố duy trì là: "${a}".`,
  },
  {
    id: 'hb-bad-habit',
    category: 'habits',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một thói quen trong sinh hoạt hằng ngày bạn muốn sửa nhất?',
    placeholder: 'VD: Thức khuya lướt điện thoại, hay trì hoãn, uống ít nước...',
    clueTemplate: (a) => `Thói quen sinh hoạt người này muốn sửa nhất là: "${a}".`,
  },
  {
    id: 'h-spend-no-regret',
    category: 'hobbies',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Khoản chi tiêu nào bạn sẵn sàng bỏ tiền mà ít khi thấy tiếc?',
    placeholder: 'VD: Đồ ăn ngon, du lịch, đồ công nghệ, sức khỏe...',
    clueTemplate: (a) => `Khoản chi tiêu người này sẵn sàng bỏ tiền không tiếc là: "${a}".`,
  },
  {
    id: 'h-dream-place',
    category: 'hobbies',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một địa điểm du lịch thực tế bạn rất muốn đi ít nhất 1 lần?',
    placeholder: 'VD: Hà Giang, Đà Lạt, Nhật Bản, Thụy Sĩ...',
    clueTemplate: (a) => `Địa điểm du lịch người này rất muốn đặt chân tới là: "${a}".`,
  },
  {
    id: 'p-want-learn',
    category: 'personality',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một kỹ năng thực tế bạn muốn học thêm trong 1–2 năm tới?',
    placeholder: 'VD: Nấu ăn, ngoại ngữ, chụp ảnh, chơi đàn, lái xe...',
    clueTemplate: (a) => `Kỹ năng thực tế người này muốn học thêm sắp tới là: "${a}".`,
  },
  {
    id: 'f-pet-peeve',
    category: 'fun',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một điều nhỏ nhặt trong đời sống dễ khiến bạn thấy khó chịu nhất?',
    placeholder: 'VD: Người thất hứa, kẹt xe, tiếng ồn lớn, nói chuyện cắt lời...',
    clueTemplate: (a) => `Điều nhỏ nhặt dễ khiến người này khó chịu nhất là: "${a}".`,
  },
  {
    id: 'p-reset-mood',
    category: 'personality',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Cách hiệu quả nhất giúp bạn lấy lại tinh thần khi đang mệt mỏi hoặc tụt mood?',
    placeholder: 'VD: Ngủ một giấc sâu, đi ăn món thích, nghe nhạc, chạy bộ...',
    clueTemplate: (a) => `Cách nhanh nhất giúp người này lấy lại tinh thần là: "${a}".`,
  },
  {
    id: 'p-hypocrite-advice',
    category: 'personality',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một lời khuyên bạn hay nói với bạn bè nhưng chính mình lại khó làm theo?',
    placeholder: 'VD: Ngủ sớm đi, đừng nghĩ nhiều nữa, nhớ tiết kiệm...',
    clueTemplate: (a) => `Lời khuyên người này hay cho bạn bè nhưng tự mình khó làm theo: "${a}".`,
  },
  {
    id: 'h-old-hobby',
    category: 'hobbies',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một sở thích bạn từng rất mê hồi đi học nhưng giờ ít có thời gian làm?',
    placeholder: 'VD: Đọc truyện, đá bóng, vẽ, chơi game với bạn...',
    clueTemplate: (a) => `Sở thích hồi đi học người này giờ ít có thời gian làm là: "${a}".`,
  },
  {
    id: 'f-friend-criteria',
    category: 'fun',
    type: 'text',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Một phẩm chất ở người khác khiến bạn rất dễ quý mến và tin tưởng?',
    placeholder: 'VD: Biết lắng nghe, đúng giờ, chân thành, hài hước...',
    clueTemplate: (a) => `Phẩm chất ở người khác dễ khiến người này quý mến nhất là: "${a}".`,
  },

  // ================= ĐỊNH DẠNG MỚI: CHỌN NHIỀU (TOP 2-3 ƯU TIÊN) =================
  {
    id: 'm-year-priority',
    category: 'personality',
    type: 'multi',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'ưu tiên trong năm nay',
    prompt: 'Chọn đúng 3 điều bạn đang ưu tiên hàng đầu trong năm nay:',
    options: [
      'Thu nhập & Tài chính',
      'Sức khỏe & Thể lực',
      'Kỹ năng & Sự nghiệp',
      'Gia đình',
      'Tình cảm cá nhân',
      'Du lịch & Trải nghiệm',
      'Thời gian nghỉ ngơi',
    ],
    minSelect: 3,
    maxSelect: 3,
    clueTemplate: (a) => `3 ưu tiên hàng đầu của người này trong năm nay là: ${a}.`,
  },
  {
    id: 'm-job-stay',
    category: 'personality',
    type: 'multi',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'yếu tố gắn bó với công việc',
    prompt: 'Chọn 2 yếu tố quan trọng nhất giúp bạn gắn bó lâu dài với một công việc/môi trường:',
    options: [
      'Thu nhập xứng đáng',
      'Đồng nghiệp & Sếp hợp gu',
      'Thời gian linh hoạt',
      'Học được nhiều thứ mới',
      'Công việc ổn định, ít áp lực',
      'Có lộ trình thăng tiến rõ',
    ],
    minSelect: 2,
    maxSelect: 2,
    clueTemplate: (a) => `2 yếu tố giữ chân người này lâu dài ở một môi trường là: ${a}.`,
  },
  {
    id: 'm-recharge-ways',
    category: 'hobbies',
    type: 'multi',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'cách nạp lại năng lượng',
    prompt: 'Chọn 2 cách giúp bạn nạp lại năng lượng nhanh nhất sau một tuần mệt mỏi:',
    options: [
      'Ngủ một giấc không báo thức',
      'Ăn một bữa thật ngon',
      'Nghe nhạc / xem phim một mình',
      'Tụ tập nói chuyện với bạn thân',
      'Vận động / tập thể thao',
      'Đi lượn phố hoặc ra ngoại ô',
    ],
    minSelect: 2,
    maxSelect: 2,
    clueTemplate: (a) => `2 cách nạp lại năng lượng hiệu quả nhất của người này là: ${a}.`,
  },
  {
    id: 'm-travel-must',
    category: 'hobbies',
    type: 'multi',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'tiêu chí đi du lịch',
    prompt: 'Khi đi du lịch cùng nhóm, chọn 2 điều bạn quan tâm nhất:',
    options: [
      'Đồ ăn địa phương phải ngon',
      'Chỗ ở sạch sẽ, thoải mái',
      'Lịch trình thong thả, không gấp',
      'Nhiều góc chụp ảnh đẹp',
      'Chi phí hợp lý, rõ ràng',
      'Đi được nhiều điểm nổi tiếng',
    ],
    minSelect: 2,
    maxSelect: 2,
    clueTemplate: (a) => `Khi đi du lịch cùng nhóm, 2 điều người này quan tâm nhất là: ${a}.`,
  },

  // ================= ĐỊNH DẠNG MỚI: GẮN VỚI THÀNH VIÊN TRONG NHÓM =================
  {
    id: 'mb-advice',
    category: 'fun',
    type: 'member',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'người hay hỏi ý kiến',
    prompt: 'Khi cần lời khuyên nghiêm túc cho một quyết định khó, bạn sẽ nghĩ đến việc hỏi ai nhất trong nhóm này?',
    clueTemplate: (a) => `Khi cần lời khuyên nghiêm túc, người này nghĩ ngay đến việc hỏi: ${a}.`,
  },
  {
    id: 'mb-travel-buddy',
    category: 'hobbies',
    type: 'member',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'bạn đồng hành du lịch',
    prompt: 'Nếu đi du lịch tự túc dài ngày chỉ cùng 1 người trong nhóm này, bạn thấy hợp nhịp với ai nhất?',
    clueTemplate: (a) => `Nếu đi du lịch tự túc dài ngày, người này thấy hợp nhịp nhất khi đi cùng: ${a}.`,
  },
  {
    id: 'mb-same-taste',
    category: 'hobbies',
    type: 'member',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'người hợp gu nhất nhóm',
    prompt: 'Trong nhóm này, ai là người có gu ăn uống hoặc gu giải trí gần giống bạn nhất?',
    clueTemplate: (a) => `Người này thấy mình hợp gu ăn uống / giải trí nhất với: ${a}.`,
  },
  {
    id: 'mb-good-news',
    category: 'fun',
    type: 'member',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'người kể tin vui đầu tiên',
    prompt: 'Nếu có một tin vui bất ngờ, ai trong nhóm này là người bạn có xu hướng nhắn kể đầu tiên?',
    clueTemplate: (a) => `Khi có tin vui bất ngờ, người này có xu hướng nhắn kể đầu tiên cho: ${a}.`,
  },
  {
    id: 'mb-crisis-partner',
    category: 'fun',
    type: 'member',
    tier: 2,
    difficulty: 'hard',
    shortTopic: 'người tin cậy lúc có việc gấp',
    prompt: 'Nếu nửa đêm gặp sự cố nhỏ ngoài đường cần gọi trợ giúp, bạn sẽ gọi ai đầu tiên trong nhóm?',
    clueTemplate: (a) => `Khi gặp sự cố gấp cần trợ giúp, người đầu tiên trong nhóm người này gọi là: ${a}.`,
  },

  // ================= ĐỊNH DẠNG MỚI: ĐIỀN VÀO CHỖ TRỐNG =================
  {
    id: 'fl-lose-sympathy',
    category: 'fun',
    type: 'fill',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Hoàn thành câu thật lòng nhất về bạn:',
    fillPrefix: 'Tôi dễ mất thiện cảm với người mới gặp nhất khi họ',
    fillSuffix: '.',
    placeholder: 'VD: nói chuyện thiếu tôn trọng, hay khoe khoang, bấm điện thoại suốt...',
    clueTemplate: (a) => `Người này chia sẻ: "Tôi dễ mất thiện cảm với người mới gặp nhất khi họ ${a}."`,
  },
  {
    id: 'fl-ideal-morning',
    category: 'habits',
    type: 'fill',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Hoàn thành câu về thói quen của bạn:',
    fillPrefix: 'Một ngày cuối tuần lý tưởng của tôi luôn bắt đầu bằng việc',
    fillSuffix: '.',
    placeholder: 'VD: ngủ tới 10h, tự pha ly cà phê, đi ăn sáng một mình...',
    clueTemplate: (a) => `Người này tiết lộ: "Một ngày cuối tuần lý tưởng của tôi luôn bắt đầu bằng việc ${a}."`,
  },
  {
    id: 'fl-secret-pride',
    category: 'personality',
    type: 'fill',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Hoàn thành câu về điểm mạnh thầm kín của bạn:',
    fillPrefix: 'Một điểm ở bản thân mà ít người để ý nhưng tôi khá tự hào là',
    fillSuffix: '.',
    placeholder: 'VD: nhớ rất kỹ tiểu tiết, giữ bình tĩnh tốt, tự nấu ăn ngon...',
    clueTemplate: (a) => `Người này tự hào thầm kín rằng: "Một điểm ít người để ý nhưng tôi khá tự hào là ${a}."`,
  },
  {
    id: 'fl-never-compromise',
    category: 'personality',
    type: 'fill',
    tier: 3,
    difficulty: 'hard',
    prompt: 'Hoàn thành câu về nguyên tắc sống của bạn:',
    fillPrefix: 'Dù bận rộn hay mệt đến mấy, tôi vẫn cố giữ nguyên tắc là',
    fillSuffix: '.',
    placeholder: 'VD: không bỏ bữa sáng, luôn giữ lời hứa, không mang việc lên giường...',
    clueTemplate: (a) => `Nguyên tắc cá nhân của người này: "Dù bận hay mệt đến mấy, tôi vẫn cố giữ nguyên tắc là ${a}."`,
  },
]

export function customDataToQuestion(item: CustomQuestionData): Question {
  const base = {
    id: item.id,
    category: 'fun' as QuestionCategory,
    tier: (item.type === 'text' ? 3 : item.type === 'scale' ? 2 : 1) as 1 | 2 | 3,
    difficulty: 'hard' as const,
    prompt: item.prompt,
    isCustom: true,
  }

  if (item.type === 'choice') {
    return {
      ...base,
      type: 'choice',
      options: item.options && item.options.length >= 2 ? item.options : ['Có', 'Không'],
      clueTemplate: (a) => `Câu hỏi nội bộ — "${item.prompt}" → Người này chọn: "${a}".`,
    }
  }
  if (item.type === 'scale') {
    return {
      ...base,
      type: 'scale',
      scaleLabels: item.scaleLabels ?? ['Rất thấp', 'Rất cao'],
      clueTemplate: (a) => `Câu hỏi nội bộ — "${item.prompt}" → Người này chấm ${a}/5.`,
    }
  }
  if (item.type === 'member') {
    return {
      ...base,
      type: 'member',
      tier: 2,
      clueTemplate: (a) => `Câu hỏi nội bộ — "${item.prompt}" → Người này chọn: ${a}.`,
    }
  }
  return {
    ...base,
    type: 'text',
    placeholder: 'Nhập câu trả lời của bạn...',
    clueTemplate: (a) => `Câu hỏi nội bộ — "${item.prompt}" → Trả lời: "${a}".`,
  }
}

function shuffle<T>(list: T[]): T[] {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Selects questions tailored to the chosen difficulty mode, player count, custom questions,
 * and anti-repeat history (prioritizing questions not played in recent games).
 */
export function selectGameQuestions(
  categories: QuestionCategory[],
  count: number,
  difficulty: DifficultyMode = 'hard',
  options?: {
    playerCount?: number
    usedQuestionIds?: string[]
    customQuestions?: CustomQuestionData[]
    includeCustom?: boolean
  }
): Question[] {
  const playerCount = options?.playerCount ?? 3
  const usedSet = new Set(options?.usedQuestionIds ?? [])
  const customList =
    options?.includeCustom && options?.customQuestions
      ? options.customQuestions
          .filter((c) => playerCount >= 3 || c.type !== 'member')
          .map(customDataToQuestion)
      : []

  const activeCategories =
    categories.length > 0
      ? categories
      : (['personality', 'hobbies', 'habits', 'fun'] as QuestionCategory[])

  // Filter out 'member' questions when only 2 players (picking the other person would be trivial)
  const eligibleBank = QUESTION_BANK.filter(
    (q) => playerCount >= 3 || q.type !== 'member'
  )

  const categoryPool = eligibleBank.filter((q) => activeCategories.includes(q.category))

  const difficultyPool =
    difficulty === 'normal'
      ? categoryPool
      : categoryPool.filter((q) => q.difficulty === 'hard')

  const basePool = difficultyPool.length >= count ? difficultyPool : categoryPool

  // Prioritize unplayed questions to avoid repeats across rounds
  const freshPool = basePool.filter((q) => !usedSet.has(q.id))
  const stalePool = basePool.filter((q) => usedSet.has(q.id))

  // Combine fresh first, then stale if needed
  const prioritizeFresh = (tier: 1 | 2 | 3) => [
    ...shuffle(freshPool.filter((q) => q.tier === tier)),
    ...shuffle(stalePool.filter((q) => q.tier === tier)),
  ]

  const picked: Question[] = []

  // Include custom group questions first (up to count)
  if (customList.length > 0) {
    picked.push(...shuffle(customList).slice(0, count))
  }

  const remaining = count - picked.length
  if (remaining > 0) {
    const tier1 = prioritizeFresh(1)
    const tier2 = prioritizeFresh(2)
    const tier3 = prioritizeFresh(3)

    const desiredT3 =
      difficulty === 'mindbend'
        ? Math.min(1, Math.floor(remaining / 4))
        : difficulty === 'hard'
          ? Math.max(1, Math.floor(remaining * 0.28))
          : Math.max(1, Math.floor(remaining * 0.35))

    const desiredT1 = Math.max(1, Math.ceil((remaining - desiredT3) * 0.5))
    const desiredT2 = Math.max(0, remaining - desiredT1 - desiredT3)

    picked.push(
      ...tier1.slice(0, desiredT1),
      ...tier2.slice(0, desiredT2),
      ...tier3.slice(0, desiredT3)
    )
  }

  if (picked.length < count) {
    const pickedIds = new Set(picked.map((q) => q.id))
    const leftovers = [
      ...shuffle(freshPool.filter((q) => !pickedIds.has(q.id))),
      ...shuffle(stalePool.filter((q) => !pickedIds.has(q.id))),
    ]
    picked.push(...leftovers.slice(0, count - picked.length))
  }

  if (picked.length < count) {
    const pickedIds = new Set(picked.map((q) => q.id))
    const fallback = shuffle(
      eligibleBank.filter(
        (q) => !pickedIds.has(q.id) && (difficulty === 'normal' || q.difficulty === 'hard')
      )
    )
    picked.push(...fallback.slice(0, count - picked.length))
  }

  const finalSet = picked.slice(0, count)

  return difficulty === 'mindbend'
    ? shuffle(finalSet)
    : finalSet.sort((a, b) => a.tier - b.tier)
}
