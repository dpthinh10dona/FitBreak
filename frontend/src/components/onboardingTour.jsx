import { useLanguage } from '../useLanguage.js';
import React, { useState, useEffect, useMemo } from 'react';
import { 
  UserCheck, 
  Calendar, 
  Utensils, 
  Users, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  X, 
  Sparkles,
  HelpCircle,
  Activity,
  Flame,
  Award,
  ShieldCheck
} from 'lucide-react';
import '../style/onboardingTour.css';

const getSteps = (t) => [
  {
    step: 0,
    tab: 'tasks',
    title: 'Chào mừng đến với VitaLab!',
    subtitle: 'Nền tảng Quản lý Sức khỏe & Luyện tập Gamification',
    badge: 'Tổng quan trang bìa',
    icon: Sparkles,
    content: (
      <div className="tour-step-content">
        <p className="tour-lead-text">
          {t("VitaLab kết hợp giữa ", "VitaLab combines ")}<strong>{t("phục hồi thể chất y khoa", "physical rehabilitation")}</strong>{t(" và ", " with ")}<strong>{t("gamification chiến đấu Raid Boss", "raid boss battles")}</strong>{t(". Dưới đây là cách bạn làm quen với trang bìa:", ". Here's how to use the dashboard:")}
        </p>
        <div className="tour-grid-cards">
          <div className="tour-info-card">
            <div className="tour-card-icon"><Activity size={20} /></div>
            <div>
              <div className="tour-card-title">{t("Thanh Header & Chỉ số Vitals", "Header and Health Metrics")}</div>
              <div className="tour-card-desc">{t("Quan sát BMI, thể trạng, phân loại hoạt động và lượng Coins đã tích lũy ở trên cùng.", "See your BMI, health classification, activity level, and coin balance at the top.")}</div>
            </div>
          </div>
          <div className="tour-info-card">
            <div className="tour-card-icon"><Flame size={20} /></div>
            <div>
              <div className="tour-card-title">{t("Banner Nhân vật & Boss Raid", "Character Banner and Raid Boss")}</div>
              <div className="tour-card-desc">{t("Hiển thị máu Boss, cấp độ nhân vật và sát thương. Hoàn thành bài tập để gây damage và nhận thưởng coin!", "See the boss's health, your character level, and damage. Complete exercises to deal damage and earn coins.")}</div>
            </div>
          </div>
          <div className="tour-info-card">
            <div className="tour-card-icon"><Award size={20} /></div>
            <div>
              <div className="tour-card-title">{t("Bảng Vận Động & Pomodoro", "Workout Board and Pomodoro Timer")}</div>
              <div className="tour-card-desc">{t("Đồng hồ đếm giờ làm việc - nghỉ ngơi kèm danh sách bài tập vận động giãn cơ hôm nay.", "Take scheduled movement breaks and see today's stretching and exercise tasks.")}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    instruction: 'Hãy cùng xem quy trình 5 bước để bắt đầu lộ trình của bạn nhé!'
  },
  {
    step: 1,
    tab: 'profile',
    title: 'Bước 1: Thiết lập Hồ sơ Sức khỏe',
    subtitle: 'Cung cấp chỉ số sinh trắc học để cá nhân hóa',
    badge: 'Bước 1 / 6',
    icon: UserCheck,
    content: (
      <div className="tour-step-content">
        <p className="tour-lead-text">
          {t("Để hệ thống và AI tính toán chính xác nhu cầu năng lượng (TDEE, Calo, Protein) cũng như lọc bài tập an toàn:", "Your details help VitaLab estimate energy and protein needs and filter out unsuitable exercises.")}
        </p>
        <ul className="tour-checklist">
          <li><strong>{t("Chiều cao & Cân nặng:", "Height and weight:")}</strong>{t(" Hệ thống tự động tính chỉ số BMI theo chuẩn WHO.", " VitaLab calculates your BMI using WHO thresholds.")}</li>
          <li><strong>{t("Mục tiêu:", "Goal:")}</strong>{t(" Chọn Giảm cân, Tăng cơ hoặc Duy trì sức khỏe.", " Choose weight loss, muscle gain, or maintaining fitness.")}</li>
          <li><strong>{t("Tình trạng sức khỏe / Bệnh lý nền:", "Health and pre-existing conditions:")}</strong>{t(" Tick chọn các vấn đề như tim mạch, dạ dày, đau khớp gối để AI lọc bài tập và thực đơn phù hợp.", " Select any relevant health conditions so VitaLab can filter exercise and meal suggestions.")}</li>
        </ul>
      </div>
    ),
    instruction: 'Bấm "Chuyển đến Hồ sơ" để đi đến màn hình nhập thông tin cá nhân.'
  },
  {
    step: 2,
    tab: 'schedule',
    title: 'Bước 2: Lập Lịch Trình Vận Động',
    subtitle: 'Sắp xếp thời gian biểu tập luyện trong tuần',
    badge: 'Bước 2 / 6',
    icon: Calendar,
    content: (
      <div className="tour-step-content">
        <p className="tour-lead-text">
          {t("Phần ", "The ")}<strong>{t("Lịch Trình Vận Động", "Schedule")}</strong>{t(" giúp bạn phân bổ thời gian rảnh để tập luyện mà không ảnh hưởng học tập/công việc:", " tab helps you fit workouts around work or school:")}
        </p>
        <ul className="tour-checklist">
          <li><strong>{t("Chọn khung giờ rảnh:", "Choose available times:")}</strong>{t(" Chọn các khung 30 phút trong tuần bạn có thể vận động.", " Select the 30-minute slots when you can exercise.")}</li>
          <li><strong>{t("Sinh lịch tập AI:", "Generate a workout schedule:")}</strong>{t(" Hệ thống phân bổ các bài tập trị liệu, cardio hoặc giãn cơ phù hợp với mức thể lực.", " VitaLab schedules exercises, cardio, and stretches based on your activity level.")}</li>
          <li><strong>{t("Lưu ý y tế (Limitation):", "Health restrictions:")}</strong>{t(" Xem các chống chỉ định cho từng bài tập ở cột bên phải.", " Check the exercise restrictions shown on the right.")}</li>
        </ul>
      </div>
    ),
    instruction: 'Bấm "Tiếp tục" để xem trang Lập Lịch Trình Vận Động.'
  },
  {
    step: 3,
    tab: 'food',
    title: 'Bước 3: Gợi Ý Thực Đơn Dinh Dưỡng',
    subtitle: 'Thực đơn chuẩn lâm sàng, vừa ngân sách & calo',
    badge: 'Bước 3 / 6',
    icon: Utensils,
    content: (
      <div className="tour-step-content">
        <p className="tour-lead-text">
          {t("Phần ", "The ")}<strong>{t("Gợi Ý Thực Đơn Tham Khảo", "Meal Plan")}</strong>{t(" thiết lập thực đơn 3 bữa ăn mỗi ngày cho bạn:", " gives you three example meals per day:")}
        </p>
        <ul className="tour-checklist">
          <li><strong>{t("Ngân sách & Dị ứng:", "Budget and allergies:")}</strong>{t(" Nhập số tiền chi cho ăn uống mỗi ngày và tick chọn các thực phẩm gây dị ứng.", " Enter your daily food budget and select any allergies.")}</li>
          <li><strong>{t("Phân tích Y khoa:", "Meal analysis:")}</strong>{t(" AI diễn giải lý do phối hợp món ăn, calo và protein.", " The AI explains why meals were selected and summarizes calories and protein.")}</li>
          <li><strong>{t("Trích dẫn nguồn & Hạn chế:", "Sources and restrictions:")}</strong>{t(" Xem nguồn tài liệu dinh dưỡng và các lưu ý món ăn ngay dưới từng món.", " Review the nutrition sources and notes beneath each dish.")}</li>
        </ul>
      </div>
    ),
    instruction: 'Bấm "Tiếp tục" để chuyển sang phần Đội nhóm rèn luyện.'
  },
  {
    step: 4,
    tab: 'team',
    title: 'Bước 4: Tham Gia Nhóm Rèn Luyện',
    subtitle: 'Sát cánh cùng đồng đội đánh Boss Raid',
    badge: 'Bước 4 / 6',
    icon: Users,
    content: (
      <div className="tour-step-content">
        <p className="tour-lead-text">
          {t("Tập luyện một mình dễ nản? Hãy gia nhập biệt đội:", "Join a team to stay motivated:")}
        </p>
        <ul className="tour-checklist">
          <li><strong>{t("Tham gia hoặc tạo Team:", "Join or create a team:")}</strong>{t(" Kết nối cùng bạn bè và đồng nghiệp qua mã nhóm.", " Connect with friends or coworkers using a team code.")}</li>
          <li><strong>{t("Đánh Boss chung:", "Fight the boss together:")}</strong>{t(" Mỗi bài tập bạn hoàn thành sẽ trừ máu trực tiếp của Raid Boss cho cả đội.", " Each exercise you complete damages the team's raid boss.")}</li>
          <li><strong>{t("Bảng xếp hạng:", "Leaderboard:")}</strong>{t(" Vinh danh những thành viên chăm chỉ và cống hiến nhiều nhất.", " See which teammates have contributed the most.")}</li>
        </ul>
      </div>
    ),
    instruction: 'Bấm "Tiếp tục" để khám phá Cửa hàng vật phẩm.'
  },
  {
    step: 5,
    tab: 'shop',
    title: 'Bước 5: Cửa Hàng Vật Phẩm & Phần Thưởng',
    subtitle: 'Đổi coin lấy trang bị và phụ kiện Avatar',
    badge: 'Bước 5 / 6',
    icon: ShoppingBag,
    content: (
      <div className="tour-step-content">
        <p className="tour-lead-text">
          {t("Mỗi khi hoàn thành nhiệm vụ Pomodoro, bài tập hoặc hạ Boss, bạn nhận được ", "You earn rewards by completing Pomodoro tasks, exercises, or boss battles: ")}<strong>Coins</strong>:
        </p>
        <ul className="tour-checklist">
          <li><strong>{t("Trang bị độc quyền:", "Equipment:")}</strong>{t(" Mũ, giáp, vũ khí giúp tăng chỉ số sức mạnh (STR / Damage).", " Helmets, armor, and weapons increase strength and damage.")}</li>
          <li><strong>{t("Tùy biến Avatar:", "Customize your avatar:")}</strong>{t(" Nâng cấp ngoại hình nhân vật chiến binh của bạn.", " Change the look of your character.")}</li>
          <li><strong>{t("Động lực duy trì:", "Stay motivated:")}</strong>{t(" Biến việc rèn luyện sức khỏe mỗi ngày thành trò chơi nhập vai thú vị.", " Make daily exercise part of a role-playing game.")}</li>
        </ul>
      </div>
    ),
    instruction: 'Bấm "Tiếp tục" để tìm hiểu về Quyền riêng tư & Dữ liệu của bạn.'
  },
  {
    step: 6,
    tab: 'privacy',
    title: 'Bước 6: Quyền Riêng Tư & Dữ Liệu Của Bạn',
    subtitle: 'Toàn quyền kiểm soát, xem và xóa dữ liệu cá nhân',
    badge: 'Bước 6 / 6',
    icon: ShieldCheck,
    content: (
      <div className="tour-step-content">
        <p className="tour-lead-text">
          {t("Tại tab ", "In the ")}<strong>{t("Quyền Riêng Tư", "Privacy")}</strong>{t(", bạn luôn nắm quyền chủ động đối với dữ liệu của mình:", " tab, you can manage your personal data:")}
        </p>
        <ul className="tour-checklist">
          <li><strong>{t("Xem & Tải xuống (.JSON):", "View and download (JSON):")}</strong>{t(" Kiểm tra minh bạch toàn bộ dữ liệu hệ thống đang lưu và tải bản sao về máy.", " Review the data VitaLab stores and download a copy.")}</li>
          <li><strong>{t("Xóa nhật ký sức khỏe:", "Clear health logs:")}</strong>{t(" Xóa sạch lịch sử sinh hiệu & trạng thái cảnh báo nhưng vẫn giữ nguyên Nickname, Avatar và điểm XP.", " Delete vital-sign history and alert status while keeping your nickname, avatar, and XP.")}</li>
          <li><strong>{t("Xóa vĩnh viễn tài khoản:", "Permanently delete your account:")}</strong>{t(" Xóa đồng bộ toàn bộ dữ liệu và tài khoản khỏi hệ thống bất cứ lúc nào.", " Remove your account and associated data when you choose.")}</li>
        </ul>
      </div>
    ),
    instruction: 'Tuyệt vời! Bạn đã nắm rõ toàn bộ lộ trình VitaLab. Bấm "Hoàn tất" để bắt đầu trải nghiệm!'
  }
];

export default function OnboardingTour({ isOpen, onClose, onNavigateTab, activeTab }) {
  const { t } = useLanguage();
  const steps = useMemo(() => getSteps(t), [t]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      // Khi mở tour, chuyển về step tương ứng
      const stepData = steps[currentStepIndex];
      if (stepData && onNavigateTab) {
        onNavigateTab(stepData.tab);
      }
    }
  }, [currentStepIndex, isOpen, onNavigateTab, steps]);

  if (!isOpen) return null;

  const currentStep = steps[currentStepIndex];
  const StepIcon = currentStep.icon;
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === steps.length - 1;

  const handleNext = () => {
    if (!isLast) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      if (onNavigateTab) {
        onNavigateTab(steps[nextIndex].tab);
      }
    } else {
      handleFinish();
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      if (onNavigateTab) {
        onNavigateTab(steps[prevIndex].tab);
      }
    }
  };

  const handleJumpToStep = (index) => {
    setCurrentStepIndex(index);
    if (onNavigateTab) {
      onNavigateTab(steps[index].tab);
    }
  };

  const handleFinish = () => {
    localStorage.setItem('fitbreak_tour_completed', 'true');
    if (onClose) onClose();
  };

  return (
    <div className="onboarding-tour-overlay" role="dialog" aria-modal="true">
      <div className="onboarding-tour-card">
        {/* Header */}
        <div className="onboarding-tour-header">
          <div className="tour-badge-wrapper">
            <span className="tour-step-pill">{t(currentStep.badge)}</span>
            <span className="tour-tab-indicator">{t("Tab đang xem: ", "Current tab: ")}<strong>{currentStep.tab.toUpperCase()}</strong></span>
          </div>
          <button 
            type="button" 
            className="tour-close-btn" 
            onClick={handleFinish}
            aria-label={t("Đóng hướng dẫn", "Close guide")}
          >
            <X size={18} />
          </button>
        </div>

        {/* Title area */}
        <div className="onboarding-tour-title-area">
          <div className="tour-icon-box">
            <StepIcon size={26} />
          </div>
          <div>
            <h2 className="tour-main-title">{t(currentStep.title)}</h2>
            <p className="tour-subtitle">{t(currentStep.subtitle)}</p>
          </div>
        </div>

        {/* Step Indicator Progress Bar */}
        <div className="tour-progress-bar-container">
          <div className="tour-steps-dots">
            {steps.map((s, idx) => (
              <button
                key={s.step}
                type="button"
                className={`tour-dot-btn ${idx === currentStepIndex ? 'active' : ''} ${idx < currentStepIndex ? 'completed' : ''}`}
                onClick={() => handleJumpToStep(idx)}
                title={t(s.title)}
              >
                {idx < currentStepIndex ? <CheckCircle2 size={12} /> : idx}
              </button>
            ))}
          </div>
          <div className="tour-progress-line">
            <div 
              className="tour-progress-fill" 
              style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Body content */}
        <div className="onboarding-tour-body">
          {currentStep.content}
          
          <div className="tour-instruction-alert">
            <div className="tour-alert-icon"><HelpCircle size={18} /></div>
            <div className="tour-alert-text">{t(currentStep.instruction)}</div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="onboarding-tour-footer">
          <button 
            type="button" 
            className="tour-btn tour-btn-secondary" 
            onClick={handlePrev}
            disabled={isFirst}
          >
            <ArrowLeft size={16} />{t(" Quay lại", " Back")}
          </button>

          <div className="tour-footer-right">
            <button 
              type="button" 
              className="tour-btn tour-btn-ghost" 
              onClick={handleFinish}
            >
              {t("Bỏ qua hướng dẫn", "Skip guide")}
            </button>
            <button 
              type="button" 
              className="tour-btn tour-btn-primary" 
              onClick={handleNext}
            >
              {isLast ? (
                <>{t("Hoàn tất & Bắt đầu ", "Finish and Start ")}<CheckCircle2 size={16} /></>
              ) : (
                <>{t("Tiếp theo ", "Next ")}<ArrowRight size={16} /></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
